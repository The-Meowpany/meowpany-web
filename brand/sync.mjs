#!/usr/bin/env node
// Copies the Meowpany kit into an app: `node brand/sync.mjs <destination folder>`.
// Every Meowpany app keeps its own copy, so none of them depends on this repository, a CDN or the
// network at run time (CAUCE has to work offline). The copy carries a VERSION file with the commit
// it came from; `--check` fails when the destination differs from this kit, which an app's CI can run.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const kit = dirname(fileURLToPath(import.meta.url));
const skip = new Set(["sync.mjs", "README.md", "VERSION"]);
const args = process.argv.slice(2);
const check = args.includes("--check");
const destination = args.find((arg) => !arg.startsWith("--"));
if (!destination) {
  console.error("Usage: node brand/sync.mjs <destination folder> [--check]");
  process.exit(2);
}

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return files(path);
  return skip.has(relative(kit, path)) ? [] : [path];
});
const digest = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

const drift = [];
for (const source of files(kit)) {
  const target = join(destination, relative(kit, source));
  if (check) {
    if (!existsSync(target) || digest(target) !== digest(source)) drift.push(relative(kit, source));
    continue;
  }
  mkdirSync(dirname(target), { recursive: true });
  cpSync(source, target);
}

if (check) {
  if (drift.length) {
    console.error(`The Meowpany kit in ${destination} differs from the source in:\n  ${drift.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`The Meowpany kit in ${destination} is current.`);
} else {
  let commit = "unknown";
  try { commit = execFileSync("git", ["-C", kit, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); } catch {}
  writeFileSync(join(destination, "VERSION"), `meowpany-web ${commit}\n`);
  console.log(`Copied the Meowpany kit to ${destination} (meowpany-web ${commit}).`);
}
