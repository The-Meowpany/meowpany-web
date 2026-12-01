// What the workshop pages share: the calls to the server (meowpany-workshops) and the texts built from its answers.
import type { WorkshopCopy } from "../workshops.ts";

export type Status = "provisional" | "verified" | "observed" | "void";
export type WorkshopEvent = {
  code: string; kind: "workshop" | "talk"; title: { es: string; en: string }; place: string; startsAt: number; minutes: number;
  timeZone: string; opensAt: number; closesAt: number; deletedAt: number; theme: string; icon: string;
  organizer: { name: string; logo: string | null; contact: string; sponsor: string | null; sponsorLogo: string | null; partners?: { name: string; logo: string | null }[] };
};
export type Certificate = { name: string; number: number; status: Status; publicCode: string; event: WorkshopEvent };
export type Lookup = { state: "early" | "open" | "closed" | "full"; consentVersion: string; event: WorkshopEvent };
export type Verification = { status: Status; initials: string; title: { es: string; en: string }; startsAt: number; timeZone: string };

/** Everyone who organizes an event, as a sentence lists them. */
export const organizersOf = ({ organizer }: WorkshopEvent, lang: "es" | "en") =>
  new Intl.ListFormat(lang, { type: "conjunction" }).format([organizer.name, ...(organizer.partners ?? []).map((partner) => partner.name)]);

/** An answer from the server that is not a success, or "offline" when there was none. */
export class ApiError extends Error {
  readonly code: string;
  readonly data: Record<string, any>;
  constructor(code: string, data: Record<string, any> = {}) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Calls the server, trying again when the signal drops. Every call is safe to repeat. */
export async function request<T>(base: string, path: string, init: RequestInit = {}, tries = 3, pause = 1200): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 15_000);
    let response: Response | undefined;
    let body: any;
    try {
      response = await fetch(`${base}${path}`, { ...init, signal: timeout.signal, credentials: "omit", referrerPolicy: "no-referrer" });
      body = await response.json();
    } catch {
      response = undefined;
    } finally {
      clearTimeout(timer);
    }
    if (response?.ok) return body as T;
    if (response && response.status < 500) throw new ApiError(body?.error ?? "other", body ?? {});
    if (attempt === tries) throw new ApiError(response ? "other" : "offline");
    await wait(pause * attempt);
  }
}

/** The certificate's private key, made on the phone so that sending twice is the same registration. */
export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key) => String(values[key] ?? whole));

export const localeOf = (lang: string) => (lang === "es" ? "es-UY" : "en-US");
export const formatDate = (at: number, lang: string, timeZone: string) =>
  new Intl.DateTimeFormat(localeOf(lang), { dateStyle: "long", timeZone }).format(at);
export const formatMoment = (at: number, lang: string, timeZone: string) =>
  new Intl.DateTimeFormat(localeOf(lang), { dateStyle: "long", timeStyle: "short", timeZone }).format(at);

export function formatLength(minutes: number, text: WorkshopCopy["certificate"]): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return fill(text.minutes, { n: m });
  if (!m) return h === 1 ? text.hour : fill(text.hours, { n: h });
  return fill(text.hoursAndMinutes, { h, m });
}

export const cleanCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const groupCode = (code: string) => code.match(/.{1,4}/g)?.join("-") ?? "";

export function errorText(error: unknown, text: WorkshopCopy, lang: string, timeZone = "America/Montevideo"): string {
  const { code, data } = error instanceof ApiError ? error : new ApiError("other");
  const template = text.errors[code as keyof WorkshopCopy["errors"]] ?? text.errors.other;
  return fill(template, {
    opens: data.opensAt ? formatMoment(data.opensAt, lang, timeZone) : "",
    closes: data.closesAt ? formatMoment(data.closesAt, lang, timeZone) : "",
  });
}

/** The language switch keeps the code or key that travels in the address. */
export function keepHashOnSwitch() {
  const update = () => document.querySelectorAll<HTMLAnchorElement>("a[data-switch]").forEach((link) => { link.hash = location.hash; });
  addEventListener("hashchange", update);
  update();
  return update;
}
