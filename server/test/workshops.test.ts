import assert from "node:assert/strict";
import { test } from "node:test";
import { statements } from "../scripts/load.mjs";
import { purge } from "../src/index.ts";
import { LIMITS } from "../src/limits.ts";
import { CONSENT_VERSION, cleanName, initials } from "../src/rules.ts";
import { HOUR, OPEN, START, event, person, setup, token } from "./support.ts";

test("someone registers and gets a provisional certificate at once", async () => {
  const { post, mine, db } = setup();
  const data = person();
  const { status, body } = await post(data);
  assert.equal(status, 201);
  assert.deepEqual([body.status, body.name, body.number, body.event.organizer.name], ["provisional", "María Pérez", 1, "Org first"]);
  assert.equal((await mine(data.token)).body.publicCode, body.publicCode);
  assert.ok(!JSON.stringify(db.prepare("SELECT * FROM registrations").all()).includes(data.token));
});

test("the certificate shows its new status on the same link", async () => {
  const { post, mine, db } = setup();
  const data = person();
  await post(data);
  db.exec("UPDATE registrations SET status = 'verified'");
  assert.equal((await mine(data.token)).body.status, "verified");
});

test("outside the window the answer says why", async () => {
  const { call, post } = setup();
  for (const [now, state] of [[START + HOUR - 1, "early"], [START + 4 * HOUR, "closed"]] as const) {
    assert.equal((await call("/events/AAAAAAAA", {}, now)).body.state, state);
    const { status, body } = await post(person(), now);
    assert.deepEqual([status, body.error], [409, `window_${state}`]);
  }
  assert.equal((await post(person(), START + HOUR)).status, 201);
  assert.equal((await post(person(), START + 4 * HOUR - 1)).status, 201);
});

test("an unknown code is refused, however it is typed", async () => {
  const { call, post } = setup();
  assert.equal((await call("/events/ZZZZZZZZ")).status, 404);
  assert.equal((await post(person({ code: "ZZZZZZZZ" }))).body.error, "unknown_code");
  assert.equal((await call("/events/aaaa-aaaa")).status, 200);
});

test("sending twice creates one certificate, even after the window closed", async () => {
  const { post, count } = setup();
  const data = person();
  const answers = await Promise.all([post(data), post(data), post(data)]);
  assert.equal(new Set(answers.map((a) => a.body.publicCode)).size, 1);
  assert.equal((await post(data, START + 5 * HOUR)).body.publicCode, answers[0].body.publicCode);
  assert.equal(count("registrations"), 1);
});

test("a key cannot be reused in another organizer's event", async () => {
  const { post } = setup();
  const data = person();
  await post(data);
  assert.equal((await post({ ...data, code: "BBBBBBBB" })).status, 400);
});

test("consent, age and the guardian's authorization are required", async () => {
  const { post } = setup();
  const fields = async (extra: object) => (await post(person(extra))).body.fields;
  assert.deepEqual(await fields({ consent: undefined }), ["consent"]);
  assert.deepEqual(await fields({ minor: undefined }), ["minor"]);
  assert.deepEqual(await fields({ minor: true }), ["guardian"]);
  assert.deepEqual(await fields({ name: "María" }), ["name"]);
  assert.equal((await post(person({ minor: true, guardian: true }))).status, 201);
});

test("only what was asked for is stored", async () => {
  const { post, db } = setup();
  await post(person({ email: "a@b.com", document: "1.234.567-8", phone: "099" }));
  assert.deepEqual(Object.keys(db.prepare("SELECT * FROM registrations").get()!), ["id", "event_id", "token_hash", "public_code", "number", "name", "minor", "guardian", "consent_version", "status", "reason", "created_at"]);
});

test("capacity holds and an annulled place is free again", async () => {
  const { call, post, db } = setup(1);
  await post(person());
  assert.equal((await post(person())).body.error, "full");
  assert.equal((await call("/events/AAAAAAAA")).body.state, "full");
  db.exec("UPDATE registrations SET status = 'void'");
  assert.equal((await post(person())).body.number, 2);
});

test("public verification shows status, event, date and initials, nothing else", async () => {
  const { post, call, db } = setup();
  const { body } = await post(person({ name: "María de los Ángeles Pérez-Gómez" }));
  const seen = await call(`/verify/${body.publicCode}`);
  assert.deepEqual(Object.keys(seen.body).sort(), ["initials", "startsAt", "status", "timeZone", "title"]);
  assert.equal(seen.body.initials, "M. D. L. Á. P. G.");
  assert.equal(seen.headers.get("X-Robots-Tag"), "noindex");
  db.exec("UPDATE registrations SET status = 'void'");
  assert.equal((await call(`/verify/${body.publicCode}`)).body.status, "void");
  assert.equal((await call("/verify/2222222222222222")).status, 404);
  assert.equal((await call("/verify")).status, 404);
});

test("the public code does not open the private certificate", async () => {
  const { post, mine } = setup();
  const { body } = await post(person());
  assert.equal((await mine(body.publicCode)).status, 404);
  assert.equal((await mine(token())).status, 404);
});

test("deleting someone removes their certificate and public verification", async () => {
  const { post, call, mine, db } = setup();
  const data = person();
  const { body } = await post(data);
  db.exec("DELETE FROM registrations");
  assert.equal((await mine(data.token)).status, 404);
  assert.equal((await call(`/verify/${body.publicCode}`)).status, 404);
});

test("data past its retention period is unreachable, then deleted", async () => {
  const { post, call, mine, env, count } = setup();
  const data = person();
  const { body } = await post(data);
  const expired = START + 30 * 24 * HOUR;
  assert.equal((await mine(data.token, expired)).status, 404);
  assert.equal((await call(`/verify/${body.publicCode}`, {}, expired)).status, 404);
  await purge(env, expired - 1);
  assert.equal(count("registrations"), 1);
  await purge(env, expired + HOUR);
  assert.equal(count("registrations"), 0);
  assert.equal(count("rate_limits"), 0);
});

test("forty people on one address register, each with a typo and a retry; guessing codes is stopped", async () => {
  const { post, call } = setup();
  for (let i = 0; i < 40; i++) {
    const data = person();
    await call("/events/AAAAAAAB");
    await call("/events/AAAAAAAA");
    assert.equal((await post(data)).status, 201);
    assert.equal((await post(data)).status, 200);
  }
  for (let i = 0; i < LIMITS.badCode.max; i++) await call("/events/ZZZZZZZZ");
  assert.equal((await call("/events/AAAAAAAA")).status, 429);
  assert.equal((await call("/events/AAAAAAAA", {}, OPEN + 11 * 60_000)).status, 200);
});

test("only the site's own pages may call from a browser", async () => {
  const { call } = setup();
  assert.equal((await call("/events/AAAAAAAA", { headers: { Origin: "https://evil.test" } })).status, 403);
  assert.equal((await call("/events/AAAAAAAA", { headers: { Origin: "https://site.test" } })).headers.get("Access-Control-Allow-Origin"), "https://site.test");
});

test("malformed requests are refused", async () => {
  const { call, post } = setup();
  for (const body of ["", "[]", "null", "{"]) assert.equal((await call("/registrations", { method: "POST", body })).status, 400);
  assert.equal((await call("/registrations", { method: "POST", body: "x".repeat(5000) })).status, 413);
  assert.equal((await post(person({ token: "short" }))).status, 400);
});

test("names keep their spelling", () => {
  assert.equal(cleanName("  José   Ñáñez "), "José Ñáñez");
  for (const bad of ["Ana", "<b>Ana</b> Paz", "Ana 1234", "- -", `${"a".repeat(99)} b`, 5]) assert.equal(cleanName(bad), null);
  assert.equal(initials("Ana O'Neill"), "A. O.");
});

test("loading an organizer again updates it and keeps the event's code", () => {
  const { db } = setup();
  for (const line of statements({ slug: "first", name: "Renamed", contact: "x@example.org", events: [event(40)] }, () => "", () => "CCCCCCCC")) db.exec(line);
  const row = db.prepare("SELECT o.name, e.code FROM events e JOIN organizers o ON o.id = e.organizer_id WHERE o.slug = 'first'").get();
  assert.deepEqual({ ...row }, { name: "Renamed", code: "AAAAAAAA" });
});
