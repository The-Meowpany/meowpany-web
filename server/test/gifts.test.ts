import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFile, svgProblem } from "../scripts/files.mjs";
import { statements } from "../scripts/load.mjs";
import { compare, nameKey, sqlFor } from "../scripts/people.mjs";
import { person, setup, token } from "./support.ts";

const gift = (slug: string, extra: object = {}) => ({ slug, kind: "badge", title: { es: slug, en: slug }, author: "A", license: "CC BY 4.0", at: "claim", file: `${slug}.png`, ...extra });
const ask = (app: ReturnType<typeof setup>, tokens: string[]) => app.call("/gifts", { method: "POST", body: JSON.stringify({ tokens }) });

function withGifts() {
  const app = setup();
  for (const line of statements({
    slug: "first", name: "Org", contact: "x@example.org",
    events: ["day", "two"].map((slug) => ({ slug, kind: "workshop", title: { es: slug, en: slug }, place: "P", start: "2026-12-05T10:00:00-03:00", minutes: 60, capacity: 40, retentionDays: 30 })),
    gifts: [gift("welcome", { event: "day" }), gift("after", { event: "day", at: "verified" }), gift("second", { event: "two", collectible: true }), gift("set", { at: "events", needed: 2, collectible: true }),
      gift("repo", { kind: "github", file: undefined, url: "https://github.com/org/repo" })],
  }, () => "", () => "CCCCCCCC", () => {})) app.db.exec(line);
  const earned = async (tokens: string[]) => (await ask(app, tokens)).body.gifts.filter((g: any) => g.earned).map((g: any) => g.title.es).sort();
  return { ...app, app, earned };
}

test("gifts arrive when claiming, when verified and for several events", async () => {
  const { post, db, earned } = withGifts();
  const a = person();
  const b = person({ code: "CCCCCCCC" });
  await post(a);
  assert.deepEqual(await earned([a.token]), ["repo", "welcome"]);
  db.exec("UPDATE registrations SET status = 'verified'");
  assert.deepEqual(await earned([a.token]), ["after", "repo", "welcome"]);
  await post(b);
  assert.deepEqual(await earned([a.token, b.token]), ["after", "repo", "second", "welcome"]);
  db.exec("UPDATE registrations SET status = 'verified'");
  assert.deepEqual(await earned([a.token, b.token]), ["after", "repo", "second", "set", "welcome"]);
});

test("the set shows what is missing without giving it away", async () => {
  const { post, app } = withGifts();
  const a = person();
  await post(a);
  const missing = (await ask(app, [a.token])).body.gifts.filter((g: any) => !g.earned);
  assert.deepEqual(missing.map((g: any) => g.title.es).sort(), ["after", "second", "set"]);
  for (const g of missing) assert.ok(!("file" in g) && !("url" in g));
});

test("each event gives its badge and all of them, verified, give the special one", async () => {
  const { post, db, app } = withGifts();
  const [a, b] = [person(), person({ code: "CCCCCCCC" })];
  await post(a);
  const first = (await ask(app, [a.token])).body;
  assert.deepEqual(first.badges.map((x: any) => x.earned), [true, false]);
  assert.deepEqual(first.special, { have: 0, total: 2 });
  await post(b);
  db.exec("UPDATE registrations SET status = 'verified'");
  const both = (await ask(app, [a.token, b.token])).body;
  assert.deepEqual([both.badges.every((x: any) => x.earned), both.special], [true, { have: 2, total: 2 }]);
});

test("someone else's certificate does not add up, and a void one earns nothing", async () => {
  const { post, db, earned } = withGifts();
  const a = person();
  const other = person({ code: "CCCCCCCC", name: "Juan Sosa" });
  await post(a);
  await post(other);
  db.exec("UPDATE registrations SET status = 'verified'");
  assert.ok(!(await earned([a.token, other.token])).includes("set"));
  db.exec("UPDATE registrations SET status = 'void'");
  assert.deepEqual(await earned([a.token]), []);
});

test("a gift's file is only handed to who earned it, never across organizers", async () => {
  const { post, db, call } = withGifts();
  const a = person();
  const stranger = person({ code: "BBBBBBBB" });
  await post(a);
  await post(stranger);
  const id = (name: string) => db.prepare("SELECT id FROM gifts WHERE slug = ?").get(name)!.id;
  const get = (name: string, key: string) => call(`/gifts/${id(name)}`, { method: "POST", body: JSON.stringify({ tokens: [key] }) });
  const ok = await get("welcome", a.token);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Content-Disposition"), "attachment");
  for (const [name, key] of [["after", a.token], ["welcome", stranger.token], ["welcome", token()]]) assert.equal((await get(name, key)).status, 404);
});

test("asking for gifts takes a short list of keys", async () => {
  const { app } = withGifts();
  assert.equal((await ask(app, [])).status, 400);
  assert.equal((await ask(app, Array.from({ length: 31 }, token))).status, 400);
  assert.deepEqual((await ask(app, [token()])).body.gifts, []);
});

test("every gift needs an author, a licence and something to give", () => {
  const load = (extra: object) => statements({ slug: "x", name: "X", contact: "c", events: [], gifts: [gift("g", extra)] }, () => "", () => "C", () => {});
  for (const bad of [{ author: "" }, { license: undefined }, { file: undefined }, { kind: "voucher" }, { at: "raffle" }, { at: "events" }, { kind: "github" }, { file: undefined, url: "http://x.y" }, { file: "../x.png" }]) assert.throws(() => load(bad));
  assert.doesNotThrow(() => load({}));
});

test("files have to be what they say", () => {
  const png = Buffer.from("89504e470d0a1a0a00", "hex");
  assert.ok(checkFile("a.png", png));
  for (const [name, bytes] of [["a.pdf", png], ["a.webp", png], ["a.stl", png], ["a.html", png], ["a.png", Buffer.alloc(0)], ["a.pdf", Buffer.from("%PDF-1.4 /JavaScript")]] as const) assert.throws(() => checkFile(name, bytes));
  assert.ok(checkFile("a.stl", Buffer.from("solid x\nendsolid x")));
});

test("an SVG can only draw", () => {
  const wrap = (inside: string, attributes = "") => `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${inside}</svg>`;
  assert.equal(svgProblem(wrap('<path d="M0 0h1" fill="url(#a)"/>')), null);
  for (const bad of [wrap("<script>1</script>"), wrap("", 'onload="x()"'), wrap("<foreignObject/>"), wrap('<use href="https://x.y/a"/>'), wrap('<image href="data:x"/>'), wrap("<style>@import 'x'</style>"), wrap('<rect fill="url(https://x.y)"/>'), `<!DOCTYPE svg>${wrap("")}`, wrap("<!-- x -->"), wrap('<a href="javascript:x"/>'), "<html></html>"]) assert.ok(svgProblem(bad), bad);
});

test("the attendance list is compared without deciding for anyone", () => {
  const people = ["María Pérez", "Juan Sosa", "Ana Lopes", "Ema Ruiz", "MARIA PEREZ"].map((name, i) => ({ number: i + 1, name, status: "provisional" }));
  const found = compare(people, ["Pérez, María", "Ana López", "Luis Díaz", "Juan Pablo Sosa", ""]);
  assert.deepEqual(found.match.map((p) => p.number), [1]);
  assert.deepEqual(found.absent.map((p) => p.number), [4]);
  assert.deepEqual(found.check.map((p) => p.number), [2, 3, 5]);
  assert.equal(found.duplicates.length, 1);
  assert.deepEqual(found.unclaimed, ["Ana López", "Luis Díaz", "Juan Pablo Sosa"]);
  assert.equal(nameKey("José  Ñáñez"), nameKey("nanez jose"));
});

test("confirming, voiding, renaming and deleting touch only that event's numbers", async () => {
  const { db, post, mine, call } = setup();
  const [a, b, other] = [person(), person(), person({ code: "BBBBBBBB" })];
  for (const p of [a, b, other]) await post(p);
  const run = (...args: [string, string, ...string[]]) => db.prepare(sqlFor(...args)).all();
  run("void", "AAAA-AAAA", "1", "Didn't attend");
  run("confirm", "AAAAAAAA", "all");
  assert.deepEqual([(await mine(a.token)).body.status, (await mine(b.token)).body.status, (await mine(other.token)).body.status], ["void", "verified", "provisional"]);
  assert.equal((await call(`/verify/${(await mine(a.token)).body.publicCode}`)).body.status, "void");
  run("rename", "AAAAAAAA", "2", "Ana O'Neill");
  assert.equal((await mine(b.token)).body.name, "Ana O'Neill");
  run("delete", "AAAAAAAA", "2");
  assert.equal((await mine(b.token)).status, 404);
  assert.equal((await mine(other.token)).status, 200);
  for (const bad of [["void", "A", "1"], ["void", "A", "1 OR 1=1", "x"], ["delete", "A"], ["rename", "A", "1", "X"], ["drop", "A"]]) assert.throws(() => sqlFor(...bad as [string, string]));
});
