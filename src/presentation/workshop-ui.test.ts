import assert from "node:assert/strict";
import { test } from "node:test";
import { workshopCopy } from "../content/workshop-copy.ts";
import { ApiError } from "../services/workshops-api.ts";
import { cleanCode, errorText, formatLength, groupCode, newToken } from "./workshop-ui.ts";

test("private keys have the form the server asks for and do not repeat", () => {
  const keys = new Set(Array.from({ length: 200 }, newToken));
  assert.equal(keys.size, 200);
  for (const key of keys) assert.match(key, /^[A-Za-z0-9_-]{43}$/);
});

test("codes, lengths and messages read well", () => {
  assert.equal(cleanCode(" abcd-efgh "), "ABCDEFGH");
  assert.equal(groupCode("ABCDEFGHJKMNPQRS"), "ABCD-EFGH-JKMN-PQRS");
  const text = workshopCopy.es.certificate;
  assert.deepEqual([45, 60, 120, 90].map((n) => formatLength(n, text)), ["45 minutos", "1 hora", "2 horas", "1 h 30 min"]);
  assert.match(errorText(new ApiError("window_closed", { closesAt: Date.parse("2026-12-05T14:00:00-03:00") }), workshopCopy.es, "es"), /5 de diciembre de 2026/);
  assert.equal(errorText(new Error("x"), workshopCopy.en, "en"), workshopCopy.en.errors.other);
});
