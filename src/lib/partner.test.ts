import assert from "node:assert/strict";
import { test } from "node:test";

import { earnings, fit, message, partnerLink } from "./partner.ts";

test("commission is split as the project is paid, to the cent", () => {
  assert.deepEqual(earnings(2000, 6, 10), { each: 200, onApproval: 100, onDelivery: 100, year: 1200, month: 100 });
  const odd = earnings(333.35, 1, 10);
  assert.equal(odd.each, 33.34);
  assert.equal(Math.round((odd.onApproval + odd.onDelivery) * 100) / 100, odd.each);
});

test("nonsense earns nothing", () => {
  for (const bad of [NaN, -5, Infinity]) assert.equal(earnings(bad, 3, 10).each, 0);
  assert.equal(earnings(1000, -1, 10).year, 0);
  assert.equal(earnings(1000, 2.9, 10).year, 200);
});

test("a partner has one code on every page", () => {
  const home = new URL(partnerLink("https://meowpany.us.ci/", "Ana@Example.com "));
  const guide = new URL(partnerLink("https://meowpany.us.ci/guia/", "ana@example.com"));
  assert.equal(home.searchParams.get("ref"), guide.searchParams.get("ref"));
  assert.equal(guide.pathname, "/guia/");
  assert.ok(!home.href.includes("example"), "the address never travels in the link");
});

test("messages are filled everywhere", () => {
  assert.equal(message("Hi {business}: {link} {link}", "Café $& Co", "L"), "Hi Café $& Co: L L");
});

test("a need and someone who decides weigh more", () => {
  assert.equal(fit([true, true, true, false, false]), "great");
  assert.equal(fit([true, false, true, false, false]), "maybe");
  assert.equal(fit([false, false, true, true, false]), "later");
});
