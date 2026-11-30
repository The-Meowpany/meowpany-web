// Virtual gifts. There are no accounts: what someone has earned is worked out from the certificates
// their phone shows, counting only those of the same organizer and the same name.
import { sha256 } from "./crypto.ts";
import type { Env } from "./index.ts";
import type { Status } from "./rules.ts";

export const KINDS = ["badge", "sticker", "wallpaper", "stl", "guide", "challenge", "github"] as const;
const TYPES: Record<string, string> = { png: "image/png", svg: "image/svg+xml", webp: "image/webp", pdf: "application/pdf", stl: "model/stl" };

type Held = { event_id: number; organizer_id: number; name: string; status: Status };
type Gift = {
  id: number; event_id: number | null; kind: string; title_es: string; title_en: string; author: string; license: string;
  at: "claim" | "verified" | "events"; needed: number; collectible: number; file: string | null; url: string | null;
};
const COLUMNS = "g.id, g.event_id, g.kind, g.title_es, g.title_en, g.author, g.license, g.at, g.needed, g.collectible, g.file, g.url";

const sameName = (a: string, b: string) => a.localeCompare(b, "es", { sensitivity: "base" }) === 0;

/** The certificates behind these keys that belong with the first one. Void ones earn nothing. */
async function held(env: Env, tokens: string[], now: number): Promise<Held[]> {
  const hashes = await Promise.all(tokens.map(sha256));
  const { results } = await env.DB.prepare(`SELECT r.token_hash, r.event_id, r.name, r.status, e.organizer_id FROM registrations r
    JOIN events e ON e.id = r.event_id
    WHERE r.token_hash IN (${hashes.map(() => "?")}) AND e.starts_at + e.retention_days * 86400000 > ?`).bind(...hashes, now).all<Held & { token_hash: string }>();
  const main = results.find((row) => row.token_hash === hashes[0]);
  if (!main || main.status === "void") return [];
  return results.filter((row) => row.status !== "void" && row.organizer_id === main.organizer_id && sameName(row.name, main.name));
}

export function earned(gift: Pick<Gift, "at" | "event_id" | "needed">, certificates: Held[]): boolean {
  const here = certificates.filter((c) => gift.event_id === null || c.event_id === gift.event_id);
  if (gift.at === "events") return new Set(certificates.filter((c) => c.status === "verified").map((c) => c.event_id)).size >= gift.needed;
  return here.some((c) => gift.at === "claim" || c.status === "verified");
}

export async function listGifts(env: Env, tokens: string[], now: number) {
  const certificates = await held(env, tokens, now);
  if (!certificates.length) return { gifts: [], badges: [], organizer: "", special: null };
  const { results: events } = await env.DB.prepare(`SELECT e.id, e.title_es, e.title_en, e.theme, e.icon, e.starts_at, e.time_zone, o.name FROM events e
    JOIN organizers o ON o.id = e.organizer_id WHERE e.organizer_id = ? AND e.starts_at + e.retention_days * 86400000 > ? ORDER BY e.starts_at`)
    .bind(certificates[0].organizer_id, now).all<{ id: number; title_es: string; title_en: string; theme: string; icon: string; starts_at: number; time_zone: string; name: string }>();
  // Every event gives its badge; having been to all of them gives the special one.
  const badges = events.map((event) => ({
    title: { es: event.title_es, en: event.title_en }, theme: event.theme, icon: event.icon, startsAt: event.starts_at, timeZone: event.time_zone,
    earned: certificates.some((c) => c.event_id === event.id),
  }));
  const have = new Set(certificates.filter((c) => c.status === "verified").map((c) => c.event_id)).size;
  const { results } = await env.DB.prepare(`SELECT ${COLUMNS} FROM gifts g WHERE g.organizer_id = ? ORDER BY g.id`).bind(certificates[0].organizer_id).all<Gift>();
  // Another event's gifts stay out, unless they are part of the set, where what is missing is shown.
  const gifts = results.filter((gift) => gift.collectible || gift.event_id === null || certificates.some((c) => c.event_id === gift.event_id)).map((gift) => {
    const got = earned(gift, certificates);
    return {
      id: gift.id, kind: gift.kind, title: { es: gift.title_es, en: gift.title_en }, author: gift.author, license: gift.license,
      at: gift.at, needed: gift.needed, collectible: Boolean(gift.collectible), earned: got,
      ...(got ? { url: gift.url, file: gift.file } : {}),
    };
  });
  return { gifts, badges, organizer: events[0]?.name ?? "", special: events.length > 1 ? { have, total: events.length } : null };
}

export async function readGift(env: Env, tokens: string[], id: number, now: number): Promise<Response | null> {
  const certificates = await held(env, tokens, now);
  if (!certificates.length) return null;
  const gift = await env.DB.prepare(`SELECT ${COLUMNS} FROM gifts g WHERE g.id = ? AND g.organizer_id = ?`).bind(id, certificates[0].organizer_id).first<Gift>();
  if (!gift?.file || !earned(gift, certificates)) return null;
  const asset = await env.ASSETS.fetch(new Request(`https://assets/${gift.file}`));
  if (!asset.ok) return null;
  return new Response(asset.body, {
    headers: {
      "Content-Type": TYPES[gift.file.split(".").pop()!] ?? "application/octet-stream",
      "Content-Disposition": "attachment", "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
