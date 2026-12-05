import assert from "node:assert/strict";
import { test } from "node:test";

import { codeFor, refFrom, referralLink } from "./referral.ts";

test("the same email always gets the same code, whatever its case or spacing", () => {
  assert.equal(codeFor("Ana@Example.com "), codeFor("ana@example.com"));
  assert.match(codeFor("ana@example.com"), /^[0-9A-Z]{7}$/);
  assert.notEqual(codeFor("ana@example.com"), codeFor("bruno@example.com"));
});

test("only well-formed codes are read from a link", () => {
  assert.equal(refFrom("?ref=ab12cd3"), "AB12CD3");
  assert.equal(refFrom("?ref=<script>"), undefined);
  assert.equal(refFrom("?utm_source=x"), undefined);
});

test("the link keeps the page and adds the code", () => {
  assert.equal(referralLink("https://meowpany.us.ci/", "AB12CD3"), "https://meowpany.us.ci/?ref=AB12CD3");
});
