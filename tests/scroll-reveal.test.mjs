import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const reveal = readFileSync(
  new URL("../components/motion/reveal.tsx", import.meta.url),
  "utf8"
);

function block(source, start) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, `missing ${start}`);
  let depth = 0;
  for (let i = source.indexOf("{", from); i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) return source.slice(from, i + 1);
  }
  throw new Error(`unclosed ${start}`);
}

const section = css.slice(css.indexOf("RIGHT-SIDE SCROLL REVEAL"));

test("right-side reveal travels far enough to be seen", () => {
  const frames = block(section, "@keyframes scroll-rise");
  assert.match(frames, /opacity:\s*0/);
  assert.match(frames, /translate:\s*0 2rem/);
});

test("revealed text is fully opaque once it has entered, even for tall blocks", () => {
  // Ends at whichever comes first: the block fully on screen, or 15rem of it.
  // Text is never left faded at the bottom of the page or while being read.
  assert.match(section, /animation-range:\s*entry 0% entry min\(100%, 15rem\)/);
});

test("section headings wipe in with clip-path and end unclipped", () => {
  const frames = block(section, "@keyframes heading-wipe");
  assert.match(frames, /clip-path:\s*inset\(0 100% 0 0\)/);
  assert.match(section, /\.heading-wipe\s*\{[^}]*animation-name:\s*scroll-rise,\s*heading-wipe/);
});

test("motion is opt-in and gated on full scroll-timeline support", () => {
  const motion = block(section, "@media (prefers-reduced-motion: no-preference)");
  const gated = block(motion, "@supports ((animation-timeline: view()) and (animation-range: entry))");
  assert.match(gated, /\.in-view\s*\{[^}]*animation:[^;]*scroll-rise[^}]*animation-timeline:\s*view\(\)/);
  // Nothing outside the media query hides content.
  const before = section.slice(0, section.indexOf("@media (prefers-reduced-motion: no-preference)"));
  assert.doesNotMatch(before, /\.in-view|\.heading-wipe/);
});

test("SectionHeading uses the heading wipe", () => {
  assert.match(reveal, /reveal && "in-view heading-wipe"/);
});
