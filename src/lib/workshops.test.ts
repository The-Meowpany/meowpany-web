import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { workshopCopy } from "../workshops.ts";
import { sheetOf } from "./certificate.ts";
import { imagePdf, pdfText } from "./pdf.ts";
import { ApiError, cleanCode, errorText, formatLength, groupCode, newToken, request, type Certificate } from "./workshops.ts";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const cert: Certificate = {
  name: "Ana Paz", number: 3, status: "provisional", publicCode: "ABCDEFGHJKMNPQRS",
  event: { code: "AAAAAAAA", kind: "workshop", title: { es: "Taller", en: "Workshop" }, place: "Canelones", startsAt: Date.parse("2026-12-05T23:30:00-03:00"), minutes: 90, timeZone: "America/Montevideo", opensAt: 0, closesAt: 1, deletedAt: 2, theme: "rose", icon: "box", organizer: { name: "Org", logo: null, contact: "a@b.c", sponsor: null, sponsorLogo: null } },
};

test("a dropped connection is tried again, a refusal is not", async () => {
  let calls = 0;
  globalThis.fetch = async () => { if (++calls < 3) throw new TypeError("network"); return Response.json({ ok: 1 }); };
  assert.deepEqual(await request("", "/x", {}, 3, 0), { ok: 1 });
  calls = 0;
  globalThis.fetch = async () => { calls++; return Response.json({ error: "full" }, { status: 409 }); };
  await assert.rejects(request("", "/x", {}, 3, 0), (error: ApiError) => error.code === "full");
  assert.equal(calls, 1);
  globalThis.fetch = async () => { throw new TypeError("network"); };
  await assert.rejects(request("", "/x", {}, 2, 0), (error: ApiError) => error.code === "offline");
});

test("private keys have the form the server asks for and do not repeat", () => {
  const keys = new Set(Array.from({ length: 200 }, newToken));
  assert.equal(keys.size, 200);
  for (const key of keys) assert.match(key, /^[A-Za-z0-9_-]{43}$/);
});

test("the certificate uses the event's date and language, and is marked until verified", () => {
  const es = sheetOf(cert, workshopCopy.es, "es", "https://x.test/v/");
  assert.equal(es.cells[0][1], "5 de diciembre de 2026");
  assert.equal(es.verifyUrl, "https://x.test/v/#ABCDEFGHJKMNPQRS");
  assert.equal(es.mark, "PROVISIONAL");
  assert.equal(sheetOf(cert, workshopCopy.en, "en", "https://x.test/v/").cells[0][1], "December 5, 2026");
  assert.equal(sheetOf({ ...cert, status: "verified" }, workshopCopy.es, "es", "https://x.test/v/").mark, "");
  assert.ok(sheetOf({ ...cert, status: "observed" }, workshopCopy.es, "es", "https://x.test/v/").mark);
});

test("codes, lengths and messages read well", () => {
  assert.equal(cleanCode(" abcd-efgh "), "ABCDEFGH");
  assert.equal(groupCode("ABCDEFGHJKMNPQRS"), "ABCD-EFGH-JKMN-PQRS");
  const text = workshopCopy.es.certificate;
  assert.deepEqual([45, 60, 120, 90].map((n) => formatLength(n, text)), ["45 minutos", "1 hora", "2 horas", "1 h 30 min"]);
  assert.match(errorText(new ApiError("window_closed", { closesAt: Date.parse("2026-12-05T14:00:00-03:00") }), workshopCopy.es, "es"), /5 de diciembre de 2026/);
  assert.equal(errorText(new Error("x"), workshopCopy.en, "en"), workshopCopy.en.errors.other);
});

test("the PDF's object table points at its objects", async () => {
  const bytes = Buffer.from(await imagePdf(new Uint8Array([255, 216, 0, 255, 217]), { width: 1, height: 1 }, ["Ñandú (1)"], "Título", "es").arrayBuffer());
  const text = bytes.toString("latin1");
  const table = text.slice(Number(text.match(/startxref\n(\d+)/)![1]));
  assert.ok(table.startsWith("xref\n0 8\n"));
  [...table.matchAll(/(\d{10}) 00000 n/g)].forEach(([, at], i) => assert.ok(text.slice(Number(at)).startsWith(`${i + 1} 0 obj`)));
  assert.equal(pdfText("ñ(Ł"), "<f1283f>");
});
