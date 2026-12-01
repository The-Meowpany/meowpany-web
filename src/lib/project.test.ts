import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { DELIVERED, keyOf, readProject, sendReview } from "./project.ts";

test("only a whole key opens a project", () => {
  const key = "0f8fad5b-d9cb-469f-a165-70867728950e";
  assert.equal(keyOf(`#${key.toUpperCase()}`), key);
  for (const bad of ["", "#", "#x", `#${key}1`, "#<script>", `#${key}&a=1`]) assert.equal(keyOf(bad), "");
});

test("the last step is the same one the script waits for", () => {
  const code = readFileSync(new URL("../../integrations/google/Code.js", import.meta.url), "utf8");
  const steps = JSON.parse(code.match(/const STEPS = (\[[^\]]*\]);/)![1]);
  assert.equal(steps.length - 1, DELIVERED);
});

test("asks and answers through the script", async () => {
  const answer = (body: object) => (async () => new Response(JSON.stringify(body))) as typeof fetch;
  assert.equal(await readProject("https://x/exec", "k", answer({ ok: false })), null);
  assert.equal((await readProject("https://x/exec", "k", answer({ ok: true, step: 3 })))?.step, 3);
  assert.equal(await sendReview("https://x/exec", { token: "k", rating: 5, text: "", publish: false }, answer({ ok: true })), true);
});
