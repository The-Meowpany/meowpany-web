// What the site remembers between visits, on the visitor's own device only (localStorage). Nothing
// here is sent anywhere: it lets a returning visitor pick up where they left off.

const PREFIX = "mp:";

export type Remembered = {
  /** Last diagnosis result: the recommended service key and when it was given. */
  diagnosis: { need: string; at: number };
  /** Project answers of an unfinished quote request. Contact details are never stored. */
  quoteDraft: { service: string; fields: Record<string, string>; at: number };
  /** When each nudge was last dismissed or acted on. */
  nudges: Record<string, number>;
  /** The visitor already asked for the guide. */
  guide: { at: number };
  /** The partner's email on the partner page: their link is worked out from it. */
  partner: string;
  /** Animations started by hand where the device asks for less motion. */
  motion: "on" | "off";
};

export function recall<K extends keyof Remembered>(key: K): Remembered[K] | undefined {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as Remembered[K]) : undefined;
  } catch {
    return undefined;
  }
}

export function remember<K extends keyof Remembered>(key: K, value: Remembered[K]): void {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* private mode: nothing is kept */ }
}

export function forget(key: keyof Remembered): void {
  try { localStorage.removeItem(PREFIX + key); } catch { /* nothing to forget */ }
}

const DAY = 86_400_000;

/** True while a timestamp is younger than the given number of days. */
export const isFresh = (at: number | undefined, days: number, now = Date.now()) =>
  typeof at === "number" && now - at >= 0 && now - at < days * DAY;
