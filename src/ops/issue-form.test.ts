import assert from "node:assert/strict";
import { test } from "node:test";

import { FIELDS, postFromIssue } from "./issue-form.ts";

const issue = (answers: Partial<Record<keyof typeof FIELDS, string>>) =>
  (Object.keys(FIELDS) as (keyof typeof FIELDS)[]).map((key) => `### ${FIELDS[key]}\r\n\r\n${answers[key] ?? "_No response_"}`).join("\r\n\r\n");

const full = {
  topic: "guide — Guía / Guide",
  esTitle: "Título", esSummary: "Resumen", esBody: "Párrafo uno.\n\n### No es un campo\n\nPárrafo dos.",
  enTitle: "Title", enSummary: "Summary", enBody: "Paragraph.",
};

test("reads every answer, keeping headings inside the text", () => {
  const result = postFromIssue(issue({ ...full, date: "2027-01-05", icon: "rocket" }), "2026-12-19");
  assert.ok("post" in result);
  assert.equal(result.post.topic, "guide");
  assert.equal(result.post.date, "2027-01-05");
  assert.equal(result.post.icon, "rocket");
  assert.equal(result.post.en.body, "Paragraph.");
});

test("empty optional fields fall back to today and the topic's icon", () => {
  const result = postFromIssue(issue(full), "2026-12-19");
  assert.ok("post" in result);
  assert.equal(result.post.date, "2026-12-19");
  assert.equal(result.post.icon, undefined);
});

test("lists what's missing", () => {
  const result = postFromIssue(issue({ ...full, topic: "", enBody: "" }), "2026-12-19");
  assert.deepEqual(result, { missing: [FIELDS.topic, FIELDS.enBody] });
});
