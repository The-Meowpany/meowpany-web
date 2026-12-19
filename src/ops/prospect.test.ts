import assert from "node:assert/strict";
import { test } from "node:test";

import type { Report } from "../domain/audit.ts";
import { message, opportunity, parseTargets, rank, toCsv, type Row } from "./prospect.ts";

const report = (categories: Record<string, number>, issue = "Reduce unused JavaScript."): Report => ({
  url: "", created: "", score: Math.round(Object.values(categories).reduce((a, b) => a + b, 0) / Object.values(categories).length),
  categories, categoryLabels: {}, checks: [],
  fixes: issue ? [{ id: "x", category: "performance", status: "fail", impact: 3, title: issue, value: "", fix: "" }] : [],
});

test("reads addresses with or without a name, once each", () => {
  const targets = parseTargets("# list\nPanadería Sol, panaderiasol.com.uy\nhttps://www.panaderiasol.com.uy/\n\nferreteria.uy\nnot a site\nCafé; https://cafe.com\t");
  assert.deepEqual(targets, [
    { name: "Panadería Sol", url: "https://panaderiasol.com.uy/" },
    { name: "ferreteria.uy", url: "https://ferreteria.uy/" },
    { name: "Café", url: "https://cafe.com/" },
  ]);
});

test("performance and SEO weigh double in the opportunity", () => {
  assert.equal(opportunity(report({ performance: 100, seo: 100, accessibility: 100, "best-practices": 100 })), 0);
  assert.equal(opportunity(report({ performance: 40, seo: 100, accessibility: 100, "best-practices": 100 })), 20);
  assert.equal(opportunity(report({ performance: 100, seo: 100, accessibility: 40, "best-practices": 100 })), 10);
});

const rows: Row[] = [
  { target: { name: "Good", url: "https://good.com/" }, report: report({ performance: 95, seo: 100 }) },
  { target: { name: "Down", url: "https://down.com/" }, error: "HTTP 500" },
  { target: { name: "Slow", url: "https://www.slow.com/" }, report: report({ performance: 30, seo: 70 }) },
];

test("best prospects first, failures last", () => {
  assert.deepEqual(rank(rows).map((row) => row.target.name), ["Slow", "Good", "Down"]);
});

test("the message is built from the audit and links to the shared report", () => {
  const text = message(rows[2], "es");
  assert.match(text, /^Hola, Slow\. Revisamos slow\.com/);
  assert.match(text, /le resta: reduce unused JavaScript\. /);
  assert.match(text, /auditoria\/\?url=https%3A%2F%2Fwww\.slow\.com%2F/);
  assert.equal(message(rows[1], "en"), "");
});

test("the CSV quotes commas and never lets a cell become a formula", () => {
  const csv = toCsv([{ target: { name: "=HYPERLINK(1)", url: "https://a.com/" }, report: report({ seo: 50 }, "Links, buttons") }], "en");
  assert.ok(csv.startsWith("\uFEFFOpportunity,"));
  assert.match(csv, /,'=HYPERLINK\(1\),/);
  assert.match(csv, /,"Links, buttons",/);
});
