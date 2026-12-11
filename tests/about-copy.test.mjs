import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const profile = read("../data/profile.tsx");
const about = read("../components/sections/about-section.tsx");

const aboutBlock = profile.slice(
  profile.indexOf("export const aboutParagraphs"),
  profile.indexOf("];", profile.indexOf("export const aboutParagraphs"))
);

test("about: heading is Hi, I'm Carl", () => {
  assert.match(about, /title="Hi, I'm Carl"/);
});

test("about: exactly the two new paragraphs", () => {
  assert.deepEqual(
    [...aboutBlock.matchAll(/^\s+"(.+)",$/gm)].map((m) => m[1]),
    [
      "I build websites for home service businesses like cleaning companies, landscapers, plumbers and detailers. Most sites I see look fine but lose customers, because there's no easy way to ask for a quote or the reply comes too late.",
      "I fix that with a fast, mobile-friendly site and a quote form that answers every request right away, even after hours. You get a free preview before you pay anything, and you talk to me directly the whole way through.",
    ]
  );
});

test("about: no tech-stack sentence", () => {
  assert.doesNotMatch(aboutBlock, /Next\.js|React|TypeScript|PostgreSQL/);
});

test("about: the three stats are unchanged", () => {
  assert.match(profile, /\{ value: "8\+", label: "web apps & sites shipped" \}/);
  assert.match(profile, /\{ value: "5 to 7d", label: "typical landing page launch" \}/);
  assert.match(profile, /\{ value: "24h", label: "average client reply time" \}/);
});

test("the left side keeps its original text", () => {
  const sidebar = read("../components/layout/sidebar.tsx");
  assert.match(sidebar, /text=\{profile\.name\}/);
  assert.match(sidebar, /Start a project/);
  assert.match(sidebar, /View services/);
  assert.match(sidebar, /\{profile\.tagline\}/);
});
