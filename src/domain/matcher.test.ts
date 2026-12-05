import assert from "node:assert/strict";
import { test } from "node:test";

import { match } from "./matcher.ts";

test("nothing ticked, nothing recommended", () => {
  assert.equal(match([]), null);
});

test("one goal points straight to its service", () => {
  assert.equal(match(["sell"])?.need, "store");
  assert.equal(match(["team"])?.need, "hours");
});

test("several goals add up, and the covered ones are listed", () => {
  const result = match(["bookings", "operations", "found"]);
  assert.equal(result?.need, "custom");
  assert.deepEqual(result?.covered, ["bookings", "operations"]);
});

test("ties go to the simpler service, unknown goals are ignored", () => {
  assert.equal(match(["found", "sell"])?.need, "website");
  assert.equal(match(["nope" as never, "maintain"])?.need, "support");
});
