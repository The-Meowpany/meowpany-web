// The first opening in the call agenda, written in the visitor's own time zone. It comes from the
// same weekly availability the booking page uses, so the two never disagree.
import { slots, type Availability } from "./slots.ts";

export function nextSlot(availability: Availability, now: Date): Date | undefined {
  return slots(availability, now)[0];
}

export function slotLabel(start: Date, locale: string, timeZone?: string): string {
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone }).format(start);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(start);
  return `${day}, ${time}`;
}
