import assert from "node:assert/strict";
import { test } from "node:test";

import { isFresh } from "./memory.ts";

const now = Date.UTC(2026, 11, 1, 12);
const day = 86_400_000;

test("a timestamp is fresh inside the window and stale after it", () => {
  assert.equal(isFresh(now - 2 * day, 3, now), true);
  assert.equal(isFresh(now - 3 * day, 3, now), false);
});

test("missing or future timestamps never count as fresh", () => {
  assert.equal(isFresh(undefined, 30, now), false);
  assert.equal(isFresh(now + day, 30, now), false);
});
