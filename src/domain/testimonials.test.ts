import assert from "node:assert/strict";
import { test } from "node:test";

import { published, readTestimonials, shortName } from "./testimonials.ts";

const rows = [
  { name: "Ana Pérez", rating: 5, text: "Pasamos de la planilla a un sistema y dejamos de perder pedidos.", at: 3 },
  { name: "Bruno", rating: 4, text: "La primera versión llegó al día siguiente y estaba completa.", at: 4 },
  { name: "Carla Núñez", rating: 4, text: "El equipo explicó cada decisión sin tecnicismos y respondió rápido.", at: 5 },
];

test("keeps authorised opinions with a text, best and newest first", () => {
  const list = published({ ok: true, testimonials: rows });
  assert.deepEqual(list.map((item) => item.name), ["Ana P.", "Carla N.", "Bruno"]);
});

test("drops ratings without words, low ratings and repeated texts", () => {
  const list = published({
    testimonials: [
      { name: "Ana", rating: 5, text: "Muy bien" },
      { name: "Ana", rating: 3, text: "No me gustó el plazo ni la forma de trabajar." },
      { name: "Ana", rating: 5, text: "Pasamos de la planilla a un sistema y dejamos de perder pedidos." },
      { name: "Beto", rating: 5, text: "Pasamos de la planilla a un sistema y dejamos de perder pedidos." },
      { name: "", rating: 5, text: "Un sistema que ordenó todo el trabajo del local." },
    ],
  });
  assert.deepEqual(list.map((item) => item.name), ["Ana"]);
});

test("shows the text as written, without the sheet's formula guard, and caps it", () => {
  const [item] = published({ testimonials: [{ name: "Ana", rating: 5, text: "'=1+1   y   listo, gracias por todo el trabajo", at: 0 }] });
  assert.equal(item.text, "=1+1 y listo, gracias por todo el trabajo");
  const [long] = published({ testimonials: [{ name: "Ana", rating: 5, text: `a${"x".repeat(900)}` }] });
  assert.equal(long.text.length, 600);
});

test("the section shows a few opinions, and nothing at all without answers", () => {
  assert.equal(published({ testimonials: rows }, 2).length, 2);
  assert.deepEqual(published(null), []);
  assert.deepEqual(published({ ok: false, error: "limit" }), []);
  assert.deepEqual(published({ testimonials: "sin opiniones" }), []);
});

test("a name is shortened to the first name and the surname's initial", () => {
  assert.equal(shortName("Ana Pérez"), "Ana P.");
  assert.equal(shortName("Ana"), "Ana");
  assert.equal(shortName("Ana P."), "Ana");
  assert.equal(shortName("  "), "");
});

test("an unreachable script leaves the section out instead of failing the page", async () => {
  assert.deepEqual(await readTestimonials("https://x/exec", (async () => { throw new Error("down"); }) as typeof fetch), []);
  const notFound = (async () => new Response("nope", { status: 500 })) as typeof fetch;
  assert.deepEqual(await readTestimonials("https://x/exec", notFound), []);

  let asked = "";
  const answer = (async (url: string) => { asked = url; return new Response(JSON.stringify({ ok: true, testimonials: rows })); }) as typeof fetch;
  assert.equal((await readTestimonials("https://x/exec", answer)).length, 3);
  assert.ok(asked.endsWith("?action=testimonials"));
});
