import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const profile = readFileSync(new URL("../data/profile.tsx", import.meta.url), "utf8");
const about = readFileSync(
  new URL("../components/sections/about-section.tsx", import.meta.url),
  "utf8"
);
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const keycapCss = css.slice(css.indexOf("STACK KEYCAPS"));

test("coloured brands use their real colours", () => {
  for (const [name, color] of [
    ["React", "#61DAFB"],
    ["TypeScript", "#3178C6"],
    ["JavaScript", "#F7DF1E"],
    ["Tailwind", "#06B6D4"],
    ["Python", "#3776AB"],
    ["PostgreSQL", "#4169E1"],
    ["Supabase", "#3FCF8E"],
    ["MongoDB", "#47A248"],
    ["Git", "#F05032"],
    ["Claude", "#D97757"],
  ]) {
    assert.match(profile, new RegExp(`name: "${name}",[^}]*color: "${color}"`), name);
  }
});

test("black brand logos follow the theme instead of going invisible", () => {
  for (const name of ["Next.js", "Flask", "GitHub"]) {
    assert.doesNotMatch(profile, new RegExp(`name: "${name}",[^}]*color:`), name);
  }
  assert.match(about, /color="currentColor"/);
});

test("stack items render as keycaps with readable names and hidden icons", () => {
  assert.match(about, /className="keycap[^"]*text-foreground/);
  assert.match(about, /<Icon[^>]*aria-hidden/);
});

test("keycaps have a 3D edge and press down only with hover and motion allowed", () => {
  assert.match(keycapCss, /\.keycap\s*\{[^}]*box-shadow:[^}]*0 5px 0/);
  assert.match(
    keycapCss,
    /@media \(hover: hover\) and \(prefers-reduced-motion: no-preference\)\s*\{\s*\.keycap:hover\s*\{[^}]*translate:\s*0 3px/
  );
});

test("pale brand colours get a deeper shade for light mode", () => {
  for (const [name, light] of [
    ["React", "#087EA4"],
    ["JavaScript", "#A88A00"],
    ["Tailwind", "#0891B2"],
    ["Supabase", "#1F9D63"],
  ]) {
    assert.match(profile, new RegExp(`name: "${name}",[^}]*lightColor: "${light}"`), name);
  }
  assert.match(about, /"--brand": color/);
  assert.match(about, /"--brand-light": lightColor/);
  assert.match(keycapCss, /\.keycap-icon\s*\{[^}]*color:\s*var\(--brand, currentColor\)/);
  assert.match(
    keycapCss,
    /:root:not\(\.dark\) \.keycap-icon\s*\{[^}]*color:\s*var\(--brand-light, var\(--brand, currentColor\)\)/
  );
});

test("light mode keys are near-white like a real light keyboard", () => {
  assert.match(keycapCss, /:root:not\(\.dark\) \.keycap\s*\{[^}]*--keycap-top:\s*3%/);
});
