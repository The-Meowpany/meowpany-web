import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyOf, ContextSink, FallbackSink, LogSink, MailtoSink, subjectOf, type Lead, type LeadSink } from "./leads.ts";

const lead: Lead = {
  kind: "prototype", language: "es", name: "Ana", email: "ana@example.com", company: "Clínica Sur",
  message: "Turnos en línea", details: { Service: "custom", Pages: undefined, Payments: true },
};

test("writes the same subject and body for every channel", () => {
  assert.equal(subjectOf(lead), "First working version request · Clínica Sur");
  assert.equal(bodyOf(lead), "Name: Ana\nEmail: ana@example.com\nCompany: Clínica Sur\nLanguage: es\nService: custom\nPayments: true\n\nTurnos en línea");
});

test("drafts an email with the request when no service is configured", async () => {
  let opened = "";
  const sink = new FallbackSink(null, new MailtoSink("hola@example.com", (url) => { opened = url; }));
  assert.equal(await sink.send(lead), "drafted");
  assert.ok(opened.startsWith("mailto:hola@example.com?subject=First%20working%20version%20request"));
  assert.ok(decodeURIComponent(opened).includes("Turnos en línea"));
});

test("falls back to email when the service fails", async () => {
  const failing: LeadSink = { send: async () => { throw new Error("down"); } };
  const working: LeadSink = { send: async () => "sent" };
  let opened = false;
  const mail = new MailtoSink("hola@example.com", () => { opened = true; });
  assert.equal(await new FallbackSink(working, mail).send(lead), "sent");
  assert.equal(opened, false);
  assert.equal(await new FallbackSink(failing, mail).send(lead), "drafted");
  assert.equal(opened, true);
});

test("adds the visit context to every lead", async () => {
  const seen: Lead[] = [];
  const sink = new ContextSink({ send: async (l) => { seen.push(l); return "sent"; } }, () => ({ Referral: "AB12CD3", Page: "/precios/" }));
  await sink.send(lead);
  assert.equal(seen[0].details?.Referral, "AB12CD3");
  assert.equal(seen[0].details?.Service, "custom");
});

test("copies the delivered lead to the follow-up sheet without waiting for it", async () => {
  const posts: { url: string; body: string }[] = [];
  const inner: LeadSink = { send: async () => "drafted" };
  const sink = new LogSink(inner, "https://script.example/exec", (async (url: string, init: RequestInit) => {
    posts.push({ url, body: String(init.body) });
    return new Response(null);
  }) as typeof fetch);
  assert.equal(await sink.send(lead), "drafted");
  assert.equal(posts[0].url, "https://script.example/exec");
  assert.equal(JSON.parse(posts[0].body).delivery, "drafted");
});

test("a failing sheet never breaks the request", async () => {
  const sink = new LogSink({ send: async () => "sent" }, "https://script.example/exec", (async () => { throw new Error("offline"); }) as typeof fetch);
  assert.equal(await sink.send(lead), "sent");
});
