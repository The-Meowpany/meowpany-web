import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

import { holidays } from "../domain/holidays.ts";
import { isFree } from "../domain/calendar.ts";
import { busyTimes, callBackend } from "./backend.ts";

// Runs integrations/google/Code.js against in-memory stand-ins of the Google services it uses.
function script(events: [Date, Date][] = []) {
  const mails: any[] = [], invites: any[] = [], sheets: Record<string, any[][]> = {}, cache = new Map<string, string>();
  let id = 0;
  const tab = (name: string) => ({
    getLastRow: () => sheets[name].length,
    appendRow: (row: any[]) => sheets[name].push(row),
    getDataRange: () => ({ getValues: () => sheets[name].map((row) => [...row]) }),
    getRange: (row: number | string, column = 1, _rows = 1, width = 1) => typeof row === "string" ? { setDataValidation() {} } : ({ getValues: () => [sheets[name][row - 1].slice(column - 1, column - 1 + width)], getValue: () => sheets[name][row - 1][column - 1], setValue: (value: any) => { sheets[name][row - 1][column - 1] = value; } }),
  });
  const format = (date: Date, zone: string, pattern: string) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short" }).formatToParts(date).map((x) => [x.type, x.value]));
    return ({ HH: p.hour, mm: p.minute, u: String(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday) + 1), yyyy: p.year, "yyyy-MM-dd": `${p.year}-${p.month}-${p.day}`, "dd/MM/yyyy HH:mm": `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` } as Record<string, string>)[pattern];
  };
  const context: any = vm.createContext({
    console: { error() {} },
    ContentService: { MimeType: {}, createTextOutput: (text: string) => ({ setMimeType: () => JSON.parse(text) }) },
    CacheService: { getScriptCache: () => ({ get: (k: string) => cache.get(k) ?? null, put: (k: string, v: string) => cache.set(k, v) }) },
    Utilities: { base64Encode: (v: string) => v, computeDigest: (_: unknown, v: string) => v, DigestAlgorithm: {}, getUuid: () => `00000000-0000-4000-8000-${String(++id).padStart(12, "0")}`, formatDate: format },
    MailApp: { sendEmail: (mail: any) => mails.push(mail) },
    SpreadsheetApp: { newDataValidation: () => ({ requireValueInList: () => ({ build: () => ({}) }) }), getActive: () => ({ getSheetByName: (n: string) => (sheets[n] ? tab(n) : null), insertSheet: (n: string) => { sheets[n] = []; return tab(n); } }) },
    CalendarApp: { getDefaultCalendar: () => ({ getEvents: () => events.map(([a, b]) => ({ isAllDayEvent: () => false, getStartTime: () => a, getEndTime: () => b })) }) },
    Calendar: { Events: { list: () => ({ items: invites }), patch: (change: any, _: string, id: string) => { Object.assign(invites.find((i) => i.id === id), change); }, insert: (event: any) => { invites.push(event); events.push([new Date(event.start.dateTime), new Date(event.end.dateTime)]); } } },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ScriptApp: { getService: () => ({ getUrl: () => "https://script.example/exec" }) },
    HtmlService: { createHtmlOutput: (html: string) => ({ html, setTitle() { return this; }, addMetaTag() { return this; } }) },
  });
  vm.runInContext(readFileSync(new URL("../../integrations/google/Code.js", import.meta.url), "utf8"), context);
  const post = (data: object) => context.doPost({ postData: { contents: JSON.stringify(data) } });
  return { context, mails, invites, sheets, post };
}

// A weekday at 11:00 in Montevideo, at least three days away and not a closed date.
function nextSlot(hourUtc = 14) {
  const date = new Date(Date.now() + 3 * 86_400_000);
  date.setUTCHours(hourUtc, 0, 0, 0);
  while ([0, 6].includes(date.getUTCDay()) || [...holidays(date.getUTCFullYear())].includes(date.toISOString().slice(0, 10))) date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

test("a form reaches the right mailbox and the sheet, without formulas", () => {
  const s = script();
  assert.equal(s.post({ action: "lead", kind: "audit", name: "=HYPERLINK(1)", email: "Ana@Example.com", subject: "Audit\r\nBcc: x@y.z", body: "Hi", details: { Page: "/auditoria/" } }).ok, true);
  assert.equal(s.mails[0].to, "themeowpany+auditorias@gmail.com");
  assert.equal(s.mails[0].replyTo, "ana@example.com");
  assert.ok(!/[\r\n]/.test(s.mails[0].subject));
  assert.equal(s.sheets.Pedidos[1][2], "'=HYPERLINK(1)");
});

test("bots, bad addresses and floods are turned away", () => {
  const s = script();
  s.post({ action: "lead", email: "bot@example.com", website: "spam" });
  assert.equal(s.post({ action: "lead", email: "a@b.c,other@b.c" }).error, "email");
  assert.equal(s.mails.length, 0);
  for (let i = 0; i < 5; i++) s.post({ action: "lead", kind: "toString", email: "a@example.com" });
  assert.equal(s.post({ action: "lead", email: "a@example.com" }).error, "limit");
  assert.equal(s.mails[0].to, "themeowpany+cotizaciones@gmail.com");
});

test("a call is booked once, only at offered times", () => {
  const start = nextSlot();
  const s = script();
  assert.equal(s.post({ action: "book", kind: "call", name: "Ana", email: "ana@example.com", start: start.toISOString() }).ok, true);
  assert.equal(s.invites[0].attendees[0].email, "ana@example.com");
  assert.equal(s.mails[0].to, "themeowpany+llamadas@gmail.com");
  assert.equal(s.mails[1].to, "ana@example.com");
  assert.equal(s.post({ action: "book", email: "b@example.com", start: start.toISOString() }).error, "taken");
  assert.equal(s.post({ action: "book", email: "c@example.com", start: nextSlot(3).toISOString() }).error, "slot");
  assert.equal(s.post({ action: "book", email: "c@example.com", start: new Date(start.getTime() + 7 * 60_000).toISOString() }).error, "slot");
  assert.equal(s.post({ action: "book", email: "c@example.com", start: new Date(Date.now() - 86_400_000).toISOString() }).error, "slot");
  assert.deepEqual(JSON.parse(JSON.stringify(s.context.doGet({ parameter: { action: "busy" } }).busy)), [[start.getTime(), start.getTime() + 1_800_000]]);
});

test("a subscription waits for a click, and leaving is final", () => {
  const s = script();
  s.post({ action: "subscribe", email: "ana@example.com", language: "en" });
  const row = s.sheets["Boletín"][1];
  assert.equal(row[4], "pending");
  assert.ok(s.mails[0].body.includes(`action=confirm&token=${row[5]}`));
  s.context.doGet({ parameter: { action: "confirm", token: row[5] } });
  assert.equal(row[4], "pending", "opening the link is not enough");
  s.context.setSubscription("confirm", row[5]);
  assert.equal(row[4], "confirmed");
  s.post({ action: "subscribe", email: "ana@example.com" });
  assert.equal(s.mails.length, 1);
  s.context.setSubscription("leave", row[5]);
  s.context.setSubscription("confirm", row[5]);
  assert.equal(row[4], "left");
  assert.ok(!s.context.doGet({ parameter: { action: "leave", token: "'><script>" } }).html.includes("<script>"));
});

test("the client sends a simple request and survives an unreachable calendar", async () => {
  let sent: any;
  const ok = (async (_: string, init: any) => { sent = init; return new Response('{"ok":true}'); }) as typeof fetch;
  assert.deepEqual(await callBackend("https://x/exec", "lead", { email: "a@b.c" }, ok), { ok: true });
  assert.ok(sent.headers["Content-Type"].startsWith("text/plain"));
  assert.equal(JSON.parse(sent.body).action, "lead");
  assert.deepEqual(await busyTimes("https://x/exec", (async () => { throw new Error("down"); }) as typeof fetch), []);
  assert.equal(isFree(new Date(1000), 30, [[1000, 2000]]), false);
  assert.equal(isFree(new Date(2000), 30, [[1000, 2000]]), true);
});

/** Every URL in a text, parsed, so checks compare the address itself and not a substring of it. */
const linksIn = (text: string) =>
  [...text.matchAll(/https?:\/\/[^\s"'<>]+/g)].flatMap(([raw]) => {
    try { return [new URL(raw.replace(/[.,;:!?)]+$/, ""))]; } catch { return []; }
  });

test("a request opens a private page and is acknowledged once, without echoing the form", () => {
  const s = script();
  const send = () => s.post({ action: "lead", kind: "quote", name: "Ana Ruiz <b>win</b>", email: "ana@example.com", language: "es", message: "Buy at http://spam.example" });
  send(); send();
  const mine = s.mails.filter((m) => m.to === "ana@example.com");
  assert.equal(mine.length, 1);
  assert.ok(!/spam|win/.test(mine[0].body));
  const token = s.sheets.Proyectos[1][1];
  const tracking = new URL(`https://meowpany.us.ci/seguimiento/#${token}`);
  assert.ok(linksIn(mine[0].body).some((link) => link.href === tracking.href));
  const page = s.context.doGet({ parameter: { action: "project", token } });
  assert.deepEqual({ name: page.name, step: page.step, preview: page.preview, reviewed: page.reviewed }, { name: "Ana", step: 0, preview: "", reviewed: false });
  assert.deepEqual([page.note, page.preview], ["", ""], "no address leaves the sheet");
  s.sheets.Proyectos[1][7] = "javascript:alert(1)";
  assert.equal(s.context.doGet({ parameter: { action: "project", token } }).preview, "");
  for (const bad of ["", "x", "00000000-0000-4000-8000-999999999999"]) assert.equal(s.context.doGet({ parameter: { action: "project", token: bad } }).ok, false);
  s.post({ action: "lead", kind: "partner", email: "partner@example.com" });
  assert.ok(!s.mails.some((m) => m.to === "partner@example.com"), "only requests for work are acknowledged");
});

test("a review needs a delivered project and is kept once", () => {
  const s = script();
  s.post({ action: "lead", kind: "quote", name: "Ana", email: "ana@example.com" });
  const token = s.sheets.Proyectos[1][1];
  assert.equal(s.post({ action: "review", token, rating: 5, text: "Muy bien" }).error, "unknown");
  s.sheets.Proyectos[1][5] = "Entregado";
  assert.equal(s.post({ action: "review", token, rating: 9 }).error, "invalid");
  assert.equal(s.post({ action: "review", token, rating: 5, text: "=1+1", publish: true }).ok, true);
  s.post({ action: "review", token, rating: 1 });
  assert.equal(s.sheets.Opiniones.length, 2);
  assert.deepEqual([...s.sheets.Opiniones[1].slice(4)], [5, "'=1+1", "sí"]);
  assert.equal(s.context.doGet({ parameter: { action: "project", token } }).reviewed, true);
  const listed = s.context.doGet({ parameter: { action: "testimonials" } }).testimonials;
  assert.deepEqual(Object.keys(listed[0]), ["name", "rating", "text", "at"], "no address or token leaves the sheet");
  assert.deepEqual([listed.length, listed[0].rating], [1, 5]);
});

test("tomorrow's calls are reminded once, and only ours", () => {
  const s = script();
  const start = { dateTime: new Date(Date.now() + 86_400_000).toISOString() };
  const guest = [{ email: "themeowpany@gmail.com", self: true }, { email: "ana@example.com", responseStatus: "needsAction" }];
  s.invites.push({ id: "1", summary: "Llamada con The Meowpany", start, attendees: guest, hangoutLink: "https://meet.example/x" }, { id: "2", summary: "Dentista", start, attendees: guest }, { id: "3", summary: "Call with The Meowpany", start, attendees: [{ email: "no@example.com", responseStatus: "declined" }] });
  s.context.remindCalls();
  s.context.remindCalls();
  assert.deepEqual(s.mails.map((m) => m.to), ["ana@example.com"]);
  assert.ok(linksIn(s.mails[0].body).some((link) => link.hostname === "meet.example" && link.pathname === "/x"));
});
