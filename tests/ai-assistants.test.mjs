import { test } from "node:test";
import assert from "node:assert/strict";

import {
  AI_PAGE_PATH,
  demos,
  demoLink,
  offer,
  pageCopy,
  steps,
} from "../data/ai-assistants.ts";

test("the page lives at /ai-assistants", () => {
  assert.equal(AI_PAGE_PATH, "/ai-assistants");
});

test("the only demo is the hair salon", () => {
  assert.deepEqual(
    demos.map((demo) => demo.kind),
    ["Hair salon"]
  );
});

test("no dental or health business appears anywhere on the page", () => {
  const text = JSON.stringify({ demos, steps, offer, pageCopy });
  assert.doesNotMatch(text, /dental|dentist|clinic|bright smile|patient/i);
});

test("every demo url is either missing or https", () => {
  for (const demo of demos) {
    assert.ok(
      demo.url === null || demo.url.startsWith("https://"),
      `${demo.name}: ${demo.url}`
    );
  }
});

test("a demo with no public url gets no link", () => {
  assert.equal(demoLink({ ...demos[0], url: null }), null);
});

test("a demo with a url links to it", () => {
  const link = demoLink({ ...demos[0], url: "https://example.vercel.app" });
  assert.deepEqual(link, {
    href: "https://example.vercel.app",
    label: `Try the ${demos[0].name} demo`,
  });
});

test("how it works has exactly 3 steps", () => {
  assert.equal(steps.length, 3);
});

test("the copy has no prices or currency", () => {
  const text = JSON.stringify({ demos, steps, offer, pageCopy });
  assert.doesNotMatch(text, /[₱$£€]|\bPHP\b|\bUSD\b|\d+\s*(pesos|dollars)/i);
});
