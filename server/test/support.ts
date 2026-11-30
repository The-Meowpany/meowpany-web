import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { statements } from "../scripts/load.mjs";
import { type Env, handle } from "../src/index.ts";
import { CONSENT_VERSION } from "../src/rules.ts";

export const HOUR = 3_600_000;
export const START = Date.parse("2026-12-05T10:00:00-03:00");
export const OPEN = START + 70 * 60_000;
export const event = (capacity: number) => ({ slug: "day", kind: "workshop", title: { es: "Taller", en: "Workshop" }, place: "Canelones", start: "2026-12-05T10:00:00-03:00", minutes: 60, capacity, retentionDays: 30 });

export function setup(capacity = 40) {
  const db = new DatabaseSync(":memory:");
  const dir = new URL("../migrations/", import.meta.url);
  for (const file of readdirSync(dir).sort()) db.exec(readFileSync(new URL(file, dir), "utf8"));
  for (const [slug, code] of [["first", "AAAAAAAA"], ["second", "BBBBBBBB"]]) {
    for (const line of statements({ slug, name: `Org ${slug}`, contact: `${slug}@example.org`, events: [event(capacity)] }, () => "", () => code)) db.exec(line);
  }
  const prepare = (sql: string) => {
    let values: any[] = [];
    const statement = {
      bind(...given: any[]) { values = given; return statement; },
      async first() { return (db.prepare(sql).get(...values) ?? null) as any; },
      async all() { return { results: db.prepare(sql).all(...values) as any[] }; },
      async run() { return db.prepare(sql).run(...values); },
    };
    return statement;
  };
  const env: Env = { DB: { prepare }, ASSETS: { fetch: async () => new Response("file") }, ALLOWED_ORIGINS: "https://site.test", RATE_LIMIT_KEY: "k" };
  const call = async (path: string, init: RequestInit = {}, now = OPEN) => {
    const response = await handle(new Request(`https://api.test${path}`, init), env, now);
    return { status: response.status, headers: response.headers, body: response.headers.get("Content-Type")?.includes("json") ? await response.json() as any : null };
  };
  const post = (data: object, now = OPEN) => call("/registrations", { method: "POST", body: JSON.stringify(data) }, now);
  const mine = (key: string, now = OPEN) => call("/certificate", { headers: { Authorization: `Bearer ${key}` } }, now);
  const count = (table: string) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()!.n;
  return { db, env, call, post, mine, count };
}
export const token = () => randomBytes(32).toString("base64url");
export const person = (extra: object = {}) => ({ code: "AAAAAAAA", token: token(), name: "María Pérez", minor: false, consent: CONSENT_VERSION, ...extra });
