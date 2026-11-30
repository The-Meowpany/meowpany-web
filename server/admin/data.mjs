// What the workshop manager can do with the data. `db` runs SQL: query(sql) gives
// rows, all(list) the rows of several queries at once, run(sql) nothing.
import { randomCode } from "../src/crypto.ts";
import { statements } from "../scripts/load.mjs";
import { compare, sqlFor } from "../scripts/people.mjs";

const quote = (text) => `'${String(text).replaceAll("'", "''")}'`;
const whole = (value) => { if (!Number.isInteger(value)) throw new Error("invalid"); return value; };
const LOGO = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]{1,82000}$/;
const keep = (logo) => { if (!LOGO.test(logo)) throw new Error("logo"); return logo; };

export const slugOf = (text) => `${text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item"}-${randomCode(4).toLowerCase()}`;

export async function state(db) {
  const [organizers, events, gifts] = await db.all(["SELECT * FROM organizers ORDER BY name",
    `SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status <> 'void') AS people,
    (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status = 'provisional') AS pending FROM events e ORDER BY e.starts_at DESC`,
    "SELECT * FROM gifts ORDER BY id"]);
  return { organizers, events, gifts, now: Date.now() };
}

export async function saveOrganizer(db, { slug, name, contact, logo, sponsor, sponsorLogo }) {
  const id = slug || slugOf(name);
  await db.run(statements({ slug: id, name, contact, logo, sponsor: sponsor || null, sponsorLogo, events: [] }, keep)[0]);
  return { slug: id };
}

const organizerRow = async (db, slug) => {
  const [row] = await db.query(`SELECT * FROM organizers WHERE slug = ${quote(slug)}`);
  if (!row) throw new Error("organizer");
  return row;
};

export async function saveEvent(db, { organizer, event }) {
  const owner = await organizerRow(db, organizer);
  const slug = event.slug || slugOf(event.title.es);
  const [before] = event.slug ? await db.query(`SELECT * FROM events WHERE slug = ${quote(slug)} AND organizer_id = ${owner.id}`) : [];
  const title = { es: event.title.es, en: event.title.en || event.title.es };
  const sql = [statements({ slug: organizer, name: owner.name, contact: owner.contact, events: [{ ...event, slug, title }] }, keep).at(-1)];
  // A registration opened or closed by hand stays that way unless the event's time changes.
  if (before && before.starts_at === Date.parse(event.start) && before.minutes === event.minutes && before.closes_at > before.opens_at && !event.resetWindow) {
    sql.push(`UPDATE events SET opens_at = ${whole(before.opens_at)}, closes_at = ${whole(before.closes_at)} WHERE id = ${whole(before.id)};`);
  }
  await db.run(sql.join("\n"));
  return { slug };
}

/** Opens the registration now, for as many minutes as given, or closes it. */
export async function setWindow(db, { id, open, minutes = 180 }, now = Date.now()) {
  await db.run(open
    ? `UPDATE events SET opens_at = ${now}, closes_at = ${now + whole(minutes) * 60_000} WHERE id = ${whole(id)};`
    : `UPDATE events SET opens_at = MIN(opens_at, ${now - 1}), closes_at = ${now} WHERE id = ${whole(id)};`);
}

/** Deletes an event and everything claimed in it. */
export async function deleteEvent(db, { id }) {
  await db.run([`DELETE FROM registrations WHERE event_id = ${whole(id)};`, `DELETE FROM gifts WHERE event_id = ${whole(id)};`, `DELETE FROM events WHERE id = ${whole(id)};`].join("\n"));
}

export const people = (db, { code }) => db.query(sqlFor("list", code));
export async function check(db, { code, attendance }) {
  return compare(await db.query(sqlFor("check", code)), attendance.split(/\r?\n/));
}
export async function act(db, { action, code, numbers, text }) {
  if (!["confirm", "void", "rename", "delete", "export"].includes(action)) throw new Error("invalid");
  return db.query(sqlFor(action, code, numbers, text));
}

export async function saveGift(db, { organizer, gift }, file) {
  const owner = await organizerRow(db, organizer);
  const slug = gift.slug || slugOf(gift.title.es);
  const event = gift.event ? [{ slug: gift.event, kind: "workshop", title: { es: "-", en: "-" }, place: "-", start: "2026-01-01T00:00:00Z", minutes: 1, capacity: 1, retentionDays: 1 }] : [];
  const title = { es: gift.title.es, en: gift.title.en || gift.title.es };
  await db.run(statements({ slug: organizer, name: owner.name, contact: owner.contact, events: event, gifts: [{ ...gift, slug, title, file }] }, keep).at(-1));
}
export const deleteGift = (db, { id }) => db.run(`DELETE FROM gifts WHERE id = ${whole(id)};`);
