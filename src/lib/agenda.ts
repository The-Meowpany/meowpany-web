// The next call opening that is really free, for the pages that announce it. The taken times come
// from the company's own server, which asks the calendar for them, and are kept a few minutes.
import { isFree, type Busy } from "./backend.ts";
import { slots, type Availability } from "./slots.ts";

export const firstFree = (availability: Availability, now: Date, busy: Busy) =>
  slots(availability, now).find((start) => isFree(start, availability.slotMinutes, busy));

let pending: Promise<Busy | null> | null = null;
function taken(): Promise<Busy | null> {
  const server = document.documentElement.dataset.agenda;
  if (!server) return Promise.resolve(null);
  try {
    const saved = JSON.parse(sessionStorage.getItem("mp:agenda") ?? "null") as { at: number; busy: Busy } | null;
    if (saved && Date.now() - saved.at < 300_000) return Promise.resolve(saved.busy);
  } catch { /* asked again */ }
  pending ??= fetch(`${server}/agenda`, { signal: AbortSignal.timeout(12_000) })
    .then(async (response) => {
      if (!response.ok) return null;
      const { busy } = await response.json() as { busy: Busy };
      try { sessionStorage.setItem("mp:agenda", JSON.stringify({ at: Date.now(), busy })); } catch { /* not kept */ }
      return busy;
    })
    .catch(() => null);
  return pending;
}

/** Calls back with the next opening, once it is known to be free. Nothing is announced otherwise. */
export function whenFree(availability: Availability, show: (start: Date) => void) {
  taken().then((busy) => {
    const start = busy && firstFree(availability, new Date(), busy);
    if (start) show(start);
  });
}
