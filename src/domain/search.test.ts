import assert from "node:assert/strict";
import { test } from "node:test";

import { search, type SearchEntry } from "./search.ts";

const entries: SearchEntry[] = [
  { lang: "es", kind: "page", title: "Software para clínicas", text: "Turnos en línea y recordatorios.", url: "/rubros/clinicas/" },
  { lang: "es", kind: "news", title: "Facturación electrónica para tiendas", text: "Qué comprobante emitir en cada venta.", url: "/novedades/facturacion/" },
  { lang: "es", kind: "page", title: "Presupuestos", text: "Cómo cotizamos una tienda o un sistema.", url: "/precios/" },
  { lang: "en", kind: "page", title: "Clinic software", text: "Online booking.", url: "/en/industries/clinics/" },
];

test("accents and case don't matter", () => {
  assert.equal(search(entries, "CLINICAS", "es")[0]?.url, "/rubros/clinicas/");
  assert.equal(search(entries, "facturacion", "es")[0]?.url, "/novedades/facturacion/");
});

test("a title match ranks above a description match", () => {
  assert.deepEqual(search(entries, "tienda", "es").map((e) => e.url), ["/novedades/facturacion/", "/precios/"]);
});

test("every word must appear, and only the page's language is searched", () => {
  assert.equal(search(entries, "turnos tienda", "es").length, 0);
  assert.equal(search(entries, "clinic", "en")[0]?.url, "/en/industries/clinics/");
  assert.equal(search(entries, "a", "es").length, 0);
});
