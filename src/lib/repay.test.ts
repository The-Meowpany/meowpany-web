import assert from "node:assert/strict";
import { test } from "node:test";

import { year } from "./repay.ts";

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

test("both ways return the same total", () => {
  for (const swing of [0, 0.4, 1]) assert.ok(Math.abs(sum(year(swing, "fixed").pay) - sum(year(swing, "pace").pay)) < 1e-9);
});

test("following sales weighs the same every month; a fixed instalment does not", () => {
  const pace = year(1, "pace");
  assert.ok(!pace.tight.some(Boolean));
  assert.ok(Math.abs(pace.worst - 0.18) < 1e-9);
  assert.ok(year(1, "fixed").tight.filter(Boolean).length > 0);
});

test("a steady business sees no difference", () => {
  assert.ok(Math.abs(year(0, "fixed").worst - year(0, "pace").worst) < 1e-9);
  assert.ok(year(5, "fixed").sales.every((s) => s > 0));
});
