// Registration and certificates for talks and workshops. Every rule is checked here: the pages only
// show what these answers say.
import { normalizeCode, randomCode, sha256 } from "./crypto.ts";
import { listGifts, readGift } from "./gifts.ts";
import { allow } from "./limits.ts";
import { CONSENT_VERSION, cleanName, expiryOf, initials, type Status, windowOf } from "./rules.ts";

interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Env {
  DB: { prepare(sql: string): Statement };
  ASSETS: { fetch(request: Request): Promise<Response> };
  ALLOWED_ORIGINS: string;
  RATE_LIMIT_KEY: string;
}

type EventRow = {
  event_id: number; code: string; kind: string; title_es: string; title_en: string; place: string; starts_at: number;
  minutes: number; time_zone: string; capacity: number; opens_at: number; closes_at: number; retention_days: number;
  theme: string; icon: string; organizer: string; logo: string | null; contact: string; sponsor: string | null; sponsor_logo: string | null;
};
type CertificateRow = EventRow & { name: string; number: number; status: Status; public_code: string };

const EVENT = `e.id AS event_id, e.code, e.kind, e.title_es, e.title_en, e.place, e.starts_at, e.minutes, e.time_zone,
  e.capacity, e.opens_at, e.closes_at, e.retention_days, e.theme, e.icon, o.name AS organizer, o.logo, o.contact, o.sponsor, o.sponsor_logo`;
const CERTIFICATE = `SELECT r.name, r.number, r.status, r.public_code, ${EVENT} FROM registrations r
  JOIN events e ON e.id = r.event_id JOIN organizers o ON o.id = e.organizer_id`;
const NOT_EXPIRED = "e.starts_at + e.retention_days * 86400000 > ?";

const fail = (error: string, status: number, extra: object = {}) => Response.json({ error, ...extra }, { status });

const describe = (event: EventRow) => ({
  code: event.code, kind: event.kind, title: { es: event.title_es, en: event.title_en }, place: event.place,
  startsAt: event.starts_at, minutes: event.minutes, timeZone: event.time_zone, opensAt: event.opens_at,
  closesAt: event.closes_at, deletedAt: expiryOf(event), theme: event.theme, icon: event.icon,
  organizer: { name: event.organizer, logo: event.logo, contact: event.contact, sponsor: event.sponsor, sponsorLogo: event.sponsor_logo },
});
const certificate = (row: CertificateRow) => ({
  name: row.name, number: row.number, status: row.status, publicCode: row.public_code, event: describe(row),
});

const findEvent = (env: Env, code: string) => env.DB.prepare(
  `SELECT ${EVENT} FROM events e JOIN organizers o ON o.id = e.organizer_id WHERE e.code = ?`,
).bind(code).first<EventRow>();
const byToken = (env: Env, hash: string, now: number) =>
  env.DB.prepare(`${CERTIFICATE} WHERE r.token_hash = ? AND ${NOT_EXPIRED}`).bind(hash, now).first<CertificateRow>();

const isToken = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);

async function readEvent(env: Env, code: string, ip: string, now: number) {
  if (!(await allow(env, "badCode", ip, now, 0)) || !(await allow(env, "lookup", ip, now))) return fail("too_many_requests", 429);
  const event = await findEvent(env, code);
  if (!event || expiryOf(event) <= now) {
    await allow(env, "badCode", ip, now);
    return fail("unknown_code", 404);
  }
  const taken = await env.DB.prepare("SELECT COUNT(*) AS total FROM registrations WHERE event_id = ? AND status <> 'void'")
    .bind(event.event_id).first<{ total: number }>();
  const state = windowOf(event, now);
  return Response.json({ state: state === "open" && taken!.total >= event.capacity ? "full" : state, consentVersion: CONSENT_VERSION, event: describe(event) });
}

async function readJson(request: Request): Promise<Record<string, unknown> | Response> {
  const text = await request.text();
  if (text.length > 4096) return fail("too_large", 413);
  try {
    const data = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch { /* answered below */ }
  return fail("invalid_json", 400);
}

async function register(env: Env, request: Request, ip: string, now: number) {
  const data = await readJson(request);
  if (data instanceof Response) return data;
  if (!(await allow(env, "badCode", ip, now, 0)) || !(await allow(env, "register", ip, now))) return fail("too_many_requests", 429);

  const code = normalizeCode(String(data.code ?? ""));
  if (!isToken(data.token)) return fail("validation", 400, { fields: ["token"] });
  const hash = await sha256(data.token);
  // The phone makes the key before sending, so a retry after a lost answer finds the first
  // registration, even if the window closed in between.
  const earlier = await byToken(env, hash, now);
  if (earlier) return earlier.code === code ? Response.json(certificate(earlier)) : fail("validation", 400, { fields: ["token"] });

  const event = await findEvent(env, code);
  if (!event) {
    await allow(env, "badCode", ip, now);
    return fail("unknown_code", 404);
  }
  const state = windowOf(event, now);
  if (state !== "open") return fail(`window_${state}`, 409, { opensAt: event.opens_at, closesAt: event.closes_at });

  const name = cleanName(data.name);
  const fields = [
    !name && "name", typeof data.minor !== "boolean" && "minor",
    data.minor === true && data.guardian !== true && "guardian", data.consent !== CONSENT_VERSION && "consent",
  ].filter(Boolean);
  if (fields.length) return fail("validation", 400, { fields });

  // One statement takes the number and the place, so two people cannot get the same one.
  await env.DB.prepare(`INSERT INTO registrations (event_id, token_hash, public_code, number, name, minor, guardian, consent_version, created_at)
    SELECT ?1, ?2, ?3, (SELECT COALESCE(MAX(number), 0) + 1 FROM registrations WHERE event_id = ?1), ?4, ?5, ?5, ?6, ?7
    WHERE (SELECT COUNT(*) FROM registrations WHERE event_id = ?1 AND status <> 'void') < ?8
    ON CONFLICT (token_hash) DO NOTHING`)
    .bind(event.event_id, hash, randomCode(16), name, data.minor ? 1 : 0, CONSENT_VERSION, now, event.capacity).run();
  const saved = await byToken(env, hash, now);
  return saved ? Response.json(certificate(saved), { status: 201 }) : fail("full", 409);
}

async function readCertificate(env: Env, request: Request, now: number) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
  const row = isToken(token) ? await byToken(env, await sha256(token), now) : null;
  return row ? Response.json(certificate(row)) : fail("not_found", 404);
}

async function gifts(env: Env, request: Request, id: string, ip: string, now: number) {
  const data = await readJson(request);
  if (data instanceof Response) return data;
  const { tokens } = data;
  if (!Array.isArray(tokens) || !tokens.length || tokens.length > 30 || !tokens.every(isToken)) return fail("validation", 400);
  if (!(await allow(env, "gifts", ip, now))) return fail("too_many_requests", 429);
  if (!id) return Response.json(await listGifts(env, tokens, now));
  return (await readGift(env, tokens, Number(id), now)) ?? fail("not_found", 404);
}

async function verify(env: Env, code: string, ip: string, now: number) {
  if (!(await allow(env, "verify", ip, now))) return fail("too_many_requests", 429);
  const row = await env.DB.prepare(`${CERTIFICATE} WHERE r.public_code = ? AND ${NOT_EXPIRED}`).bind(code, now).first<CertificateRow>();
  if (!row) return fail("not_found", 404);
  return Response.json({ status: row.status, initials: initials(row.name), title: { es: row.title_es, en: row.title_en }, startsAt: row.starts_at, timeZone: row.time_zone });
}

/** Deletes what is past its event's retention period. */
export async function purge(env: Env, now: number) {
  await env.DB.prepare("DELETE FROM registrations WHERE event_id IN (SELECT id FROM events WHERE starts_at + retention_days * 86400000 <= ?)").bind(now).run();
  await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at <= ?").bind(now).run();
}

async function route(request: Request, env: Env, now: number): Promise<Response> {
  const { pathname } = new URL(request.url);
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const [, root, rest = ""] = pathname.match(/^\/([a-z]+)(?:\/([A-Za-z0-9-]{1,40}))?$/) ?? [];
  const action = `${request.method} ${root}`;
  if (action === "GET events" && rest) return readEvent(env, normalizeCode(rest), ip, now);
  if (action === "POST registrations" && !rest) return register(env, request, ip, now);
  if (action === "GET certificate" && !rest) return readCertificate(env, request, now);
  if (action === "POST gifts" && /^\d*$/.test(rest)) return gifts(env, request, rest, ip, now);
  if (action === "GET verify" && rest) return verify(env, normalizeCode(rest), ip, now);
  return fail("not_found", 404);
}

export async function handle(request: Request, env: Env, now = Date.now()): Promise<Response> {
  const origin = request.headers.get("Origin");
  const allowed = env.ALLOWED_ORIGINS.split(",");
  let response: Response;
  if (!env.RATE_LIMIT_KEY) response = fail("not_configured", 503);
  else if (origin && !allowed.includes(origin)) response = fail("origin_not_allowed", 403);
  else if (request.method === "OPTIONS") response = new Response(null, { status: 204 });
  else {
    try {
      response = await route(request, env, now);
    } catch {
      // The details could carry personal data, so they are neither answered nor logged.
      response = fail("server_error", 500);
    }
  }
  const { headers } = response;
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Robots-Tag", "noindex");
  headers.set("Vary", "Origin");
  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST");
    headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return response;
}

export default {
  fetch: (request: Request, env: Env) => handle(request, env),
  scheduled: (_event: unknown, env: Env) => purge(env, Date.now()),
};
