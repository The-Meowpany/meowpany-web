import assert from "node:assert/strict";
import { test } from "node:test";

import { PLACEHOLDER, checkPairs, checkPost, checkSlugs, draftPost, parseFrontmatter, slugify } from "./post.ts";

const input = {
  topic: "guide" as const,
  date: "2026-12-19",
  es: { title: "¿Cuánto cuesta una app?", summary: "Lo que define el precio.", body: "Texto en **español**.\r\n\n## Detalle" },
  en: { title: "What does an app cost?", summary: "What sets the price.", body: "Text in English." },
};

test("slugify drops accents, punctuation and case", () => {
  assert.equal(slugify("¿Cuánto cuesta una tienda? (2027)"), "cuanto-cuesta-una-tienda-2027");
  assert.equal(slugify("  --Ñandú--  "), "nandu");
});

test("a draft gives both files the same name and the topic's tag and icon", () => {
  const post = draftPost(input);
  assert.equal(post.file, "what-does-an-app-cost");
  assert.match(post.es, /^slug: "cuanto-cuesta-una-app"$/m);
  assert.match(post.es, /^tag: "Guía"$/m);
  assert.match(post.en, /^tag: "Guide"$/m);
  assert.match(post.en, /^icon: "book-open"$/m);
  assert.doesNotMatch(post.en, /^slug:/m);
  assert.doesNotMatch(post.es, /\r/);
});

test("a fresh draft passes its own check", () => {
  const post = draftPost(input);
  assert.deepEqual(checkPost("es.md", post.es, "es", new Set(["book-open"])), []);
  assert.deepEqual(checkPost("en.md", post.en, "en", new Set(["book-open"])), []);
});

test("quotes in titles survive the round trip", () => {
  const post = draftPost({ ...input, en: { ...input.en, title: 'The "first version", explained' } });
  assert.equal(parseFrontmatter(post.en)?.data.title, 'The "first version", explained');
});

test("reports what would break the page", () => {
  const text = `---\ntitle: "Hola"\ndate: 19/12/2026\ntopic: "news"\nicon: "nope"\ntag: "X"\n---\n# Título\n`;
  const messages = checkPost("x.md", text, "es", new Set(["rocket"])).filter((f) => f.level === "error").map((f) => f.message);
  assert.ok(messages.some((m) => m.includes('"summary"')));
  assert.ok(messages.some((m) => m.includes("YYYY-MM-DD")));
  assert.ok(messages.some((m) => m.includes('"topic"')));
  assert.ok(messages.some((m) => m.includes('Icon "nope"')));
  assert.ok(messages.some((m) => m.includes("##")));
  assert.equal(checkPost("x.md", "no frontmatter", "es")[0].level, "error");
  const unwritten = draftPost({ ...input, es: { ...input.es, body: PLACEHOLDER } }).es;
  assert.ok(checkPost("x.md", unwritten, "es").some((f) => f.message.includes("placeholder")));
});

test("warns about titles and summaries search engines would cut", () => {
  const long = draftPost({ ...input, es: { ...input.es, title: "a".repeat(70), summary: "b".repeat(170) } });
  const warnings = checkPost("x.md", long.es, "es").filter((f) => f.level === "warning");
  assert.equal(warnings.length, 2);
});

test("every post needs both languages and a unique address", () => {
  assert.equal(checkPairs(["a.md", "b.md"], ["a.md", "c.md"]).length, 2);
  assert.equal(checkSlugs([{ file: "a.md", slug: "x" }, { file: "b.md", slug: "x" }]).length, 1);
});
