// Loads an organizer and its events from a JSON file: node scripts/load.mjs data/example.json [--remote]
// Loading again updates the same events and keeps their codes.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomCode } from "../src/crypto.ts";
import { KINDS } from "../src/gifts.ts";
import { checkFile } from "./files.mjs";

const MAX_LOGO = 60_000;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const sql = (value) => value === null ? "NULL" : typeof value === "number" ? String(value) : `'${String(value).replaceAll("'", "''")}'`;

function need(object, keys, where) {
  for (const key of keys) if (object[key] === undefined || object[key] === "") throw new Error(`${where}: missing ${key}`);
}

/** Updates the row when it exists, except for the columns in `fixed`. */
function upsert(table, row, keys, fixed = []) {
  const columns = Object.keys(row);
  const changes = columns.filter((c) => !keys.includes(c) && !fixed.includes(c)).map((c) => `${c} = excluded.${c}`);
  const organizer = `(SELECT id FROM organizers WHERE slug = ${sql(row.organizer_id ?? null)})`;
  const values = columns.map((c) => c === "organizer_id" ? organizer
    : c === "event_id" && row[c] ? `(SELECT id FROM events WHERE organizer_id = ${organizer} AND slug = ${sql(row[c])})` : sql(row[c]));
  return `INSERT INTO ${table} (${columns}) VALUES (${values.join(", ")}) ON CONFLICT (${keys}) DO UPDATE SET ${changes.join(", ")};`;
}

export function statements(data, readLogo, code = () => randomCode(8), publish = (file) => file) {
  need(data, ["slug", "name", "contact", "events"], "organizer");
  const out = [upsert("organizers", {
    slug: data.slug, name: data.name, contact: data.contact, logo: data.logo ? readLogo(data.logo) : null,
    sponsor: data.sponsor ?? null, sponsor_logo: data.sponsorLogo ? readLogo(data.sponsorLogo) : null,
  }, ["slug"])];
  for (const event of data.events) {
    const where = `event ${event.slug}`;
    need(event, ["slug", "kind", "title", "place", "start", "minutes", "capacity", "retentionDays"], where);
    need(event.title, ["es", "en"], `title of ${event.slug}`);
    for (const key of ["minutes", "capacity", "retentionDays"]) if (!Number.isInteger(event[key])) throw new Error(`${where}: ${key} must be a whole number`);
    const starts = Date.parse(event.start);
    if (Number.isNaN(starts) || !/(Z|[+-]\d\d:\d\d)$/.test(event.start)) throw new Error(`${where}: start needs a date with its time zone offset`);
    const opens = starts + event.minutes * 60_000;
    out.push(upsert("events", {
      organizer_id: data.slug, slug: event.slug, code: code(), kind: event.kind,
      title_es: event.title.es, title_en: event.title.en, place: event.place, starts_at: starts, minutes: event.minutes,
      time_zone: event.timeZone ?? "America/Montevideo", capacity: event.capacity, opens_at: opens,
      closes_at: opens + (event.windowMinutes ?? 180) * 60_000, retention_days: event.retentionDays,
      theme: event.theme ?? "rose", icon: event.icon ?? "box",
    }, ["organizer_id", "slug"], ["code"]));
  }
  for (const gift of data.gifts ?? []) {
    const where = `gift ${gift.slug}`;
    need(gift, ["slug", "kind", "title", "author", "license", "at"], where);
    need(gift.title, ["es", "en"], `title of ${gift.slug}`);
    if (!KINDS.includes(gift.kind)) throw new Error(`${where}: kind must be one of ${KINDS.join(", ")}`);
    if (!["claim", "verified", "events"].includes(gift.at)) throw new Error(`${where}: at must be claim, verified or events`);
    if (gift.at === "events" && !(gift.needed >= 1)) throw new Error(`${where}: say how many events it takes in "needed"`);
    if (gift.event && !data.events.some((event) => event.slug === gift.event)) throw new Error(`${where}: unknown event ${gift.event}`);
    if (gift.file && gift.file !== basename(gift.file)) throw new Error(`${where}: the file goes next to the JSON, without folders`);
    if (gift.url && !gift.url.startsWith("https://")) throw new Error(`${where}: links must use https`);
    if (gift.kind === "github" && !gift.url?.startsWith("https://github.com/")) throw new Error(`${where}: a GitHub gift needs a github.com link`);
    if (!gift.file && !gift.url) throw new Error(`${where}: it needs a file or a link`);
    out.push(upsert("gifts", {
      organizer_id: data.slug, slug: gift.slug, event_id: gift.event ?? null, kind: gift.kind, title_es: gift.title.es, title_en: gift.title.en,
      author: gift.author, license: gift.license, at: gift.at, needed: gift.needed ?? 0, collectible: gift.collectible ? 1 : 0,
      file: gift.file ? publish(gift.file) : null, url: gift.url ?? null,
    }, ["organizer_id", "slug"]));
  }
  return out;
}

function readLogo(path) {
  const bytes = readFileSync(path);
  const type = bytes.toString("hex", 0, 4) === "89504e47" ? "png" : bytes.toString("hex", 0, 3) === "ffd8ff" ? "jpeg" : null;
  if (!type) throw new Error(`${path}: logos must be PNG or JPEG`);
  if (bytes.length > MAX_LOGO) throw new Error(`${path}: logos must be under ${MAX_LOGO / 1000} KB`);
  return `data:image/${type};base64,${bytes.toString("base64")}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, where] = process.argv.slice(2);
  if (!file) throw new Error("Usage: node scripts/load.mjs <file.json> [--remote]");
  const folder = dirname(resolve(file));
  const lines = statements(JSON.parse(readFileSync(file, "utf8")), (logo) => readLogo(join(folder, logo)), undefined, (file) => {
    const bytes = readFileSync(join(folder, file));
    checkFile(file, bytes);
    const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}${extname(file).toLowerCase()}`;
    mkdirSync(join(root, "gifts"), { recursive: true });
    copyFileSync(join(folder, file), join(root, "gifts", name));
    return name;
  });
  const script = join(root, ".load.sql");
  const wrangler = (...args) => execFileSync(process.execPath, [join(root, "node_modules", "wrangler", "bin", "wrangler.js"),
    "d1", "execute", "workshops", where === "--remote" ? "--remote" : "--local", ...args], { cwd: root, stdio: "inherit" });
  try {
    writeFileSync(script, lines.join("\n"));
    wrangler("--file", script, "--yes");
  } finally {
    rmSync(script, { force: true });
  }
  wrangler("--command", "SELECT o.name, e.slug, e.code FROM events e JOIN organizers o ON o.id = e.organizer_id ORDER BY e.starts_at");
}
