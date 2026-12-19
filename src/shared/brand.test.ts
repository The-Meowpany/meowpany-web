// The Meowpany kit in /brand is the source every app copies. The published logos under
// public/brand must stay the same files, and the kit must copy cleanly with sync.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

for (const name of ["wordmark.svg", "mark.svg", "mark-dark.svg", "logo.svg"]) {
  test(`public/brand/${name} is the kit's logo`, () => {
    assert.deepEqual(readFileSync(join("public/brand", name)), readFileSync(join("brand/logo", name)));
  });
}

test("sync.mjs copies the kit and --check sees it current, then sees a change", () => {
  const destination = mkdtempSync(join(tmpdir(), "meowpany-kit-"));
  try {
    execFileSync("node", ["brand/sync.mjs", destination], { stdio: "pipe" });
    assert.match(readFileSync(join(destination, "VERSION"), "utf8"), /^meowpany-web /);
    execFileSync("node", ["brand/sync.mjs", destination, "--check"], { stdio: "pipe" });
    execFileSync("node", ["-e", `require("fs").appendFileSync(${JSON.stringify(join(destination, "tokens.css"))}, "x")`]);
    assert.throws(() => execFileSync("node", ["brand/sync.mjs", destination, "--check"], { stdio: "pipe" }));
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
});
