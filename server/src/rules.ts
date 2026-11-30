export type Status = "provisional" | "verified" | "observed" | "void";
export type Window = "early" | "open" | "closed";

export const CONSENT_VERSION = "2026-11-draft";
const DAY = 86_400_000;

export const windowOf = (event: { opens_at: number; closes_at: number }, now: number): Window =>
  now < event.opens_at ? "early" : now >= event.closes_at ? "closed" : "open";

/** First and last name as on the paper sheet, tidied; null when it cannot be one. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.normalize("NFC").replace(/\s+/g, " ").trim();
  if (name.length > 100 || !/^[\p{L}\p{M}'’.\- ]+$/u.test(name)) return null;
  return name.split(" ").filter((part) => /\p{L}/u.test(part)).length >= 2 ? name : null;
}

export const initials = (name: string) =>
  name.split(/[\s-]+/).filter((part) => /\p{L}/u.test(part)).map((part) => `${part.match(/\p{L}/u)![0].toLocaleUpperCase("es")}.`).join(" ");

export const expiryOf = (event: { starts_at: number; retention_days: number }) => event.starts_at + event.retention_days * DAY;
