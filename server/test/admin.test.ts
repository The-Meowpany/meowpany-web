import assert from "node:assert/strict";
import { test } from "node:test";
import * as admin from "../admin/data.mjs";
import { HOUR, OPEN, person, setup } from "./support.ts";

const form = (extra: object = {}) => ({ kind: "workshop", title: { es: "Día d'prueba", en: "" }, place: "Sala", start: "2026-12-06T10:00:00-03:00", minutes: 60, capacity: 20, windowMinutes: 180, retentionDays: 90, theme: "sky", icon: "bot", ...extra });
function open() {
  const app = setup();
  const all = async (list: string[]) => list.map((sql) => app.db.prepare(sql).all() as any[]);
  const db = { all, query: async (sql: string) => app.db.prepare(sql).all() as any[], run: async (sql: string) => { app.db.exec(sql); } };
  return { ...app, manager: db };
}

test("an event is created, edited and keeps its code", async () => {
  const { manager, call } = open();
  const { slug } = await admin.saveEvent(manager, { organizer: "first", event: form() });
  const find = async () => (await admin.state(manager)).events.find((e: any) => e.slug === slug);
  const made = await find();
  assert.deepEqual([made.title_en, made.theme, made.icon, made.people], ["Día d'prueba", "sky", "bot", 0]);
  await admin.saveEvent(manager, { organizer: "first", event: form({ slug, place: "Otra" }) });
  const edited = await find();
  assert.deepEqual([edited.place, edited.code], ["Otra", made.code]);
  assert.equal((await call(`/events/${made.code}`)).body.event.theme, "sky");
});

test("registration opens and closes by hand, and editing the text does not undo it", async () => {
  const { manager, call } = open();
  const { slug } = await admin.saveEvent(manager, { organizer: "first", event: form() });
  const find = async () => (await admin.state(manager)).events.find((e: any) => e.slug === slug);
  const { id, code } = await find();
  const now = OPEN + HOUR;
  const state = async (at = now) => (await call(`/events/${code}`, {}, at)).body.state;
  assert.equal(await state(), "early");
  await admin.setWindow(manager, { id, open: true, minutes: 60 }, now);
  assert.equal(await state(), "open");
  await admin.saveEvent(manager, { organizer: "first", event: form({ slug, place: "Otra" }) });
  assert.equal(await state(), "open");
  await admin.setWindow(manager, { id, open: false }, now + 1000);
  assert.equal(await state(now + 2000), "closed");
  await admin.saveEvent(manager, { organizer: "first", event: form({ slug, start: "2026-12-07T10:00:00-03:00" }) });
  assert.equal(await state(now + 2000), "early");
});

test("deleting an event takes its certificates and gifts, and nobody else's", async () => {
  const { manager, post, count, mine } = open();
  const [a, other] = [person(), person({ code: "BBBBBBBB" })];
  await post(a);
  await post(other);
  await admin.saveGift(manager, { organizer: "first", gift: { title: { es: "G", en: "" }, kind: "sticker", author: "A", license: "L", at: "claim", event: "day" } }, "x.png");
  assert.equal(count("gifts"), 1);
  const { id } = (await admin.state(manager)).events.find((e: any) => e.code === "AAAAAAAA");
  await admin.deleteEvent(manager, { id });
  assert.equal((await mine(a.token)).status, 404);
  assert.equal((await mine(other.token)).status, 200);
  assert.equal(count("gifts"), 0);
});

test("the attendance check proposes and only acting changes something", async () => {
  const { manager, post, mine } = open();
  const [a, b] = [person(), person({ name: "Juan Sosa" })];
  await post(a);
  await post(b);
  const found = await admin.check(manager, { code: "AAAAAAAA", attendance: "Pérez María\r\n" });
  assert.deepEqual([found.match.length, found.absent.length], [1, 1]);
  assert.equal((await mine(b.token)).body.status, "provisional");
  await admin.act(manager, { action: "void", code: "AAAAAAAA", numbers: "2", text: "No asistió" });
  await admin.act(manager, { action: "confirm", code: "AAAAAAAA", numbers: "1" });
  assert.deepEqual([(await mine(a.token)).body.status, (await mine(b.token)).body.status], ["verified", "void"]);
  await assert.rejects(admin.act(manager, { action: "list", code: "A", numbers: "1" }));
});

test("organizers need no code, and only images are taken as logos", async () => {
  const { manager } = open();
  const { slug } = await admin.saveOrganizer(manager, { name: "Otra O'Org", contact: "a@b.org", logo: "data:image/png;base64,AAAA" });
  const row = (await admin.state(manager)).organizers.find((o: any) => o.slug === slug);
  assert.deepEqual([row.name, row.logo], ["Otra O'Org", "data:image/png;base64,AAAA"]);
  await assert.rejects(admin.saveOrganizer(manager, { name: "X", contact: "a@b.org", logo: "data:image/svg+xml;base64,AAAA" }));
});
