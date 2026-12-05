// The next call opening that is really free, for the pages that announce it.
import { isFree, type Busy } from "./calendar.ts";
import { slots, type Availability } from "./slots.ts";

export const firstFree = (availability: Availability, now: Date, busy: Busy) =>
  slots(availability, now).find((start) => isFree(start, availability.slotMinutes, busy));
