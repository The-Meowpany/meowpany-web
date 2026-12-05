import assert from "node:assert/strict";
import { test } from "node:test";
import { workshopCopy } from "../content/workshop-copy.ts";
import type { Certificate } from "../services/workshops-api.ts";
import { sheetOf } from "./certificate.ts";
import { imagePdf, pdfText } from "./pdf.ts";

const cert: Certificate = {
  name: "Ana Paz", number: 3, status: "provisional", publicCode: "ABCDEFGHJKMNPQRS",
  event: { code: "AAAAAAAA", kind: "workshop", title: { es: "Taller", en: "Workshop" }, place: "Canelones", startsAt: Date.parse("2026-12-05T23:30:00-03:00"), minutes: 90, timeZone: "America/Montevideo", opensAt: 0, closesAt: 1, deletedAt: 2, theme: "rose", icon: "box", organizer: { name: "Org", logo: null, contact: "a@b.c", sponsor: null, sponsorLogo: null } },
};

test("the certificate uses the event's date and language, and is marked until verified", () => {
  const es = sheetOf(cert, workshopCopy.es, "es", "https://x.test/v/");
  assert.equal(es.cells[0][1], "5 de diciembre de 2026");
  assert.equal(es.verifyUrl, "https://x.test/v/#ABCDEFGHJKMNPQRS");
  assert.equal(es.mark, "PROVISIONAL");
  assert.equal(sheetOf(cert, workshopCopy.en, "en", "https://x.test/v/").cells[0][1], "December 5, 2026");
  assert.equal(sheetOf({ ...cert, status: "verified" }, workshopCopy.es, "es", "https://x.test/v/").mark, "");
  assert.ok(sheetOf({ ...cert, status: "observed" }, workshopCopy.es, "es", "https://x.test/v/").mark);
});

test("the PDF's object table points at its objects", async () => {
  const bytes = Buffer.from(await imagePdf(new Uint8Array([255, 216, 0, 255, 217]), { width: 1, height: 1 }, ["Ñandú (1)"], "Título", "es").arrayBuffer());
  const text = bytes.toString("latin1");
  const table = text.slice(Number(text.match(/startxref\n(\d+)/)![1]));
  assert.ok(table.startsWith("xref\n0 8\n"));
  [...table.matchAll(/(\d{10}) 00000 n/g)].forEach(([, at], i) => assert.ok(text.slice(Number(at)).startsWith(`${i + 1} 0 obj`)));
  assert.equal(pdfText("ñ(Ł"), "<f1283f>");
});
