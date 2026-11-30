// Works on an event's certificates after it, from the team's computer. Add --remote for the real ones.
//   node scripts/people.mjs list CODE
//   node scripts/people.mjs check CODE attendance.txt      one name per line; changes nothing
//   node scripts/people.mjs confirm CODE 1,2,5 | all       "all" skips the void ones
//   node scripts/people.mjs void CODE 3,7 "reason"
//   node scripts/people.mjs rename CODE 4 "Right Name"
//   node scripts/people.mjs export CODE 4
//   node scripts/people.mjs delete CODE 4
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeCode } from "../src/crypto.ts";
import { cleanName } from "../src/rules.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const quote = (text) => `'${String(text).replaceAll("'", "''")}'`;

/** Ignores case, accents, punctuation and the order of the names. */
export const nameKey = (name) => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L} ]/gu, " ").split(/\s+/).filter(Boolean).sort().join(" ");

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
function similar(a, b) {
  const [x, y] = [a.split(" "), b.split(" ")];
  const [few, many] = x.length < y.length ? [x, y] : [y, x];
  return distance(a, b) <= 2 || (few.length >= 2 && few.every((part) => many.includes(part)));
}

/** Compares the claimed certificates with the attendance list. A person decides what to do about it. */
export function compare(people, attendance) {
  const present = attendance.map((name) => name.trim()).filter(Boolean).map((name) => ({ name, key: nameKey(name) }));
  const unclaimed = [...present];
  const result = { match: [], check: [], absent: [], duplicates: [], unclaimed: [] };
  const seen = new Map();
  for (const person of people.filter((p) => p.status !== "void")) {
    const key = nameKey(person.name);
    if (seen.has(key)) result.duplicates.push([seen.get(key), person]);
    else seen.set(key, person);
    const exact = unclaimed.findIndex((other) => other.key === key);
    if (exact >= 0) { result.match.push(person); unclaimed.splice(exact, 1); continue; }
    const close = present.filter((other) => similar(other.key, key)).map((other) => other.name);
    if (close.length) result.check.push({ ...person, close });
    else result.absent.push(person);
  }
  result.unclaimed = unclaimed.map((other) => other.name);
  return result;
}

const eventId = (code) => `(SELECT id FROM events WHERE code = ${quote(normalizeCode(code))})`;
function numbersOf(text) {
  if (!/^\d+(,\d+)*$/.test(text ?? "")) throw new Error("Give the certificate numbers, such as 3 or 3,7,12");
  return text;
}

export function sqlFor(action, code, ...rest) {
  const from = `FROM registrations WHERE event_id = ${eventId(code)}`;
  const these = () => `event_id = ${eventId(code)} AND number IN (${numbersOf(rest[0])})`;
  const set = (change, where) => `UPDATE registrations SET ${change} WHERE ${where} RETURNING number, name, status`;
  if (action === "list" || action === "check") return `SELECT number, name, status, reason ${from} ORDER BY number`;
  if (action === "confirm") return set("status = 'verified', reason = NULL", rest[0] === "all" ? `event_id = ${eventId(code)} AND status <> 'void'` : these());
  if (action === "void") {
    if (!rest[1]?.trim()) throw new Error("Give the reason, in quotes");
    return set(`status = 'void', reason = ${quote(rest[1].trim())}`, these());
  }
  if (action === "rename") {
    const name = cleanName(rest[1]);
    if (!name || rest[0].includes(",")) throw new Error("Give one number and the full name, in quotes");
    return set(`name = ${quote(name)}`, these());
  }
  if (action === "export") return `SELECT number, name, minor, guardian, consent_version, status, reason, created_at FROM registrations WHERE ${these()}`;
  if (action === "delete") return `DELETE FROM registrations WHERE ${these()} RETURNING number`;
  throw new Error("Use list, check, confirm, void, rename, export or delete");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).filter((arg) => arg !== "--remote");
  const where = process.argv.includes("--remote") ? "--remote" : "--local";
  const [action, code, ...rest] = args;
  if (!code) throw new Error("Usage: node scripts/people.mjs <action> <event code> ...");
  const output = execFileSync(process.execPath, [join(root, "node_modules", "wrangler", "bin", "wrangler.js"),
    "d1", "execute", "workshops", where, "--json", "--command", sqlFor(action, code, ...rest)], { cwd: root, encoding: "utf8" });
  const rows = JSON.parse(output)[0].results;
  if (action !== "check") {
    console.table(rows);
    if (!rows.length) console.log("Nothing found with that code and number.");
  } else {
    const found = compare(rows, readFileSync(rest[0], "utf8").replace(/^﻿/, "").split(/\r?\n/));
    const show = (p) => `  ${p.number}. ${p.name}${p.close ? `  ~ ${p.close.join(" / ")}` : ""}`;
    const block = (title, lines) => console.log(`\n${title}: ${lines.length}${lines.length ? `\n${lines.join("\n")}` : ""}`);
    block("On the attendance list", found.match.map(show));
    block("Similar names, look at them", found.check.map(show));
    block("Not on the attendance list", found.absent.map(show));
    block("Same name twice", found.duplicates.map((pair) => pair.map(show).join("   ")));
    block("Attended without claiming", found.unclaimed.map((name) => `  ${name}`));
    if (found.match.length) console.log(`\nNumbers to confirm: ${found.match.map((p) => p.number).join(",")}`);
    if (found.absent.length) console.log(`Numbers not on the list: ${found.absent.map((p) => p.number).join(",")}`);
  }
}
