import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const profile = readFileSync(new URL("../data/profile.tsx", import.meta.url), "utf8");
const section = readFileSync(
  new URL("../components/sections/services-section.tsx", import.meta.url),
  "utf8"
);

const servicesBlock = profile.slice(
  profile.indexOf("export const services"),
  profile.indexOf("export const timeline")
);

test("two home service offers with exact titles and meta", () => {
  const titles = [...servicesBlock.matchAll(/title: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(titles, [
    "Quote-ready website",
    "AI chat & booking assistant",
    // serviceSteps titles follow in the same block
    "Free preview",
    "Your feedback",
    "Launch",
  ]);
  assert.match(servicesBlock, /meta: "About 7 days · free preview"/);
  assert.match(servicesBlock, /meta: "First setup free"/);
  assert.match(servicesBlock, /href: "\/ai-assistants"/);
});

test("checklists match the spec", () => {
  for (const item of [
    "Instant-reply quote form",
    "Built for phones",
    "Your own domain",
    "Answers 24/7",
    "Bookings dashboard",
    "Hands off to you",
  ]) {
    assert.ok(servicesBlock.includes(`"${item}"`), `missing ${item}`);
  }
});

test("three how-it-works steps", () => {
  assert.match(servicesBlock, /export const serviceSteps/);
  for (const body of [
    "Tell me about your business and I'll build a preview of your new site. You don't pay anything yet.",
    "We adjust it together until it feels right. You talk to me directly.",
    "Your site goes live in about 7 days, ready to take quote requests.",
  ]) {
    assert.ok(servicesBlock.includes(body), `missing step: ${body}`);
  }
});

test("old offers and prices are gone", () => {
  assert.doesNotMatch(servicesBlock, /MVPs|Figma|Frontend & Performance|[₱$]\d/);
});

test("section renders cards, ordered steps and the custom line", () => {
  assert.match(section, /serviceSteps/);
  assert.match(section, /<ol/);
  assert.match(section, /<Check[^>]*aria-hidden/);
  assert.match(section, /bg-muted/);
  assert.match(section, /lg:grid-cols-2/);
  assert.match(section, /Need something custom, like a web app or dashboard\? Ask me\./);
  assert.match(section, /scrollToSection\("contact"\)/);
});
