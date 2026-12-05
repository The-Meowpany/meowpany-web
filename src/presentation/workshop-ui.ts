// Text, dates and keys the workshop pages show. Pure helpers: the network lives in
// src/services/workshops-api.ts.
import type { WorkshopCopy } from "../content/workshop-copy.ts";
import { ApiError, type WorkshopEvent } from "../services/workshops-api.ts";

/** Everyone who organizes an event, as a sentence lists them. */
export const organizersOf = ({ organizer }: WorkshopEvent, lang: "es" | "en") =>
  new Intl.ListFormat(lang, { type: "conjunction" }).format([organizer.name, ...(organizer.partners ?? []).map((partner) => partner.name)]);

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
