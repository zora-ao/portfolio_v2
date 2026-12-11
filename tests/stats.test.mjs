import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const profile = read("../data/profile.tsx");
const about = read("../components/sections/about-section.tsx");
const css = read("../app/globals.css");

const statsBlock = profile.slice(
  profile.indexOf("export const stats"),
  profile.indexOf("];", profile.indexOf("export const stats"))
);

test("each stat is one number with a suffix", () => {
  const rows = [...statsBlock.matchAll(/\{ to: (\d+), suffix: "(.*?)", label: "(.*?)" \}/g)].map(
    (m) => [Number(m[1]), m[2], m[3]]
  );
  assert.deepEqual(rows, [
    [8, "+", "web apps & sites shipped"],
    [7, "d", "to launch a landing page"],
    [24, "h", "average client reply time"],
  ]);
});

test("no number ranges like '5 to 7' are left", () => {
  assert.doesNotMatch(statsBlock, /\d+ to \d+/);
});

test("screen readers get the real value, the animated digits are hidden from them", () => {
  assert.match(about, /className="sr-only"[^>]*>\s*\{stat\.to\}\s*\{stat\.suffix\}/);
  assert.match(about, /<span aria-hidden>\s*<span\s+className="stat-count"/);
});

test("the count-up uses a registered integer and the stagger index", () => {
  assert.match(css, /@property --stat-n\s*\{[^}]*syntax:\s*"<integer>"/);
  assert.match(css, /\.stat-count::before\s*\{[^}]*content:\s*counter\(stat\)/);
  assert.match(about, /"--stat-to": stat\.to/);
  assert.match(about, /"--stat-i": index/);
});

test("the count-up only animates when motion is allowed", () => {
  const motionBlocks = [...css.matchAll(/@media \(prefers-reduced-motion: no-preference\) \{/g)].map((m) => m.index);
  const animated = css.indexOf("animation: stat-count");
  assert.ok(animated > -1);
  assert.ok(motionBlocks.some((start) => start < animated));
  // Without animation, the resting value is the final number.
  assert.match(css, /\.stat-count\s*\{[^}]*--stat-n:\s*var\(--stat-to\)/);
});

test("on phones the count follows scrolling, gated by feature support", () => {
  assert.match(
    css,
    /@supports \(\(animation-timeline: view\(\)\) and \(animation-range: entry\)\)\s*\{\s*\.stat-count\s*\{[^}]*animation-timeline:\s*view\(\)/
  );
});
