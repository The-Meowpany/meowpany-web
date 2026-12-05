import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

import { easter, holidays } from "./holidays.ts";

test("finds Easter and what hangs from it", () => {
  assert.deepEqual([2025, 2026, 2027, 2028].map((y) => easter(y).toISOString().slice(0, 10)), ["2025-04-20", "2026-04-05", "2027-03-28", "2028-04-16"]);
  const year = holidays(2027);
  for (const date of ["2027-02-08", "2027-02-09", "2027-03-22", "2027-03-26", "2027-01-01", "2027-12-25"]) assert.ok(year.includes(date), date);
});

test("moves the holidays the law moves", () => {
  // In 2027: 19 April is a Monday, 18 May a Tuesday and 12 October a Tuesday.
  assert.ok(holidays(2027).includes("2027-04-19"));
  assert.ok(holidays(2027).includes("2027-05-17") && !holidays(2027).includes("2027-05-18"));
  assert.ok(holidays(2027).includes("2027-10-11"));
  // In 2029: 19 April is a Thursday and goes to the next Monday.
  assert.ok(holidays(2029).includes("2029-04-23"));
});

test("the script closes on the same days as the site", () => {
  const context: any = vm.createContext({});
  vm.runInContext(readFileSync(new URL("../../integrations/google/Code.js", import.meta.url), "utf8"), context);
  for (let year = 2026; year < 2046; year++) assert.deepEqual([...context.holidays_(year)], holidays(year));
});
