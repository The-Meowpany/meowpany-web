import assert from "node:assert/strict";
import { test } from "node:test";

import { nextSlot, slotLabel } from "./nextSlot.ts";
import type { Availability } from "./slots.ts";

const agenda: Availability = {
  timeZone: "America/Montevideo", days: [1, 2, 3, 4, 5], from: "10:00", until: "17:30",
  slotMinutes: 30, horizonDays: 14, noticeHours: 24, closed: [],
};

test("the next opening respects the notice period and working days", () => {
  // Friday 27 Nov 2026, 15:00 in Montevideo: with 24 h notice the first opening is Monday 10:00.
  const start = nextSlot(agenda, new Date("2026-11-27T18:00:00Z"));
  assert.equal(start?.toISOString(), "2026-11-30T13:00:00.000Z");
});

test("the label is written in the visitor's time zone", () => {
  const start = new Date("2026-11-30T13:00:00Z");
  assert.match(slotLabel(start, "es-UY", "America/Montevideo"), /30.*10:00/);
  assert.match(slotLabel(start, "en-US", "America/New_York"), /30.*08:00/);
});
