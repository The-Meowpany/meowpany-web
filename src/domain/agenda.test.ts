import assert from "node:assert/strict";
import { test } from "node:test";

import { firstFree } from "./agenda.ts";

test("skips what the calendar has taken", () => {
  const agenda = { timeZone: "America/Montevideo", days: [1, 2, 3, 4, 5], from: "10:00", until: "17:30", slotMinutes: 30, horizonDays: 14, noticeHours: 24 };
  const now = new Date("2026-11-29T12:00:00Z");
  assert.equal(firstFree(agenda, now, [])?.toISOString(), "2026-11-30T13:00:00.000Z");
  const morning: [number, number] = [Date.parse("2026-11-30T12:00:00Z"), Date.parse("2026-11-30T15:10:00Z")];
  assert.equal(firstFree(agenda, now, [morning])?.toISOString(), "2026-11-30T15:30:00.000Z");
  assert.equal(firstFree(agenda, now, [[0, Date.parse("2027-12-31T00:00:00Z")]]), undefined);
});
