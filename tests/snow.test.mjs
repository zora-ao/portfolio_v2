import { test } from "node:test";
import assert from "node:assert/strict";

import {
  createFlakes,
  isSnowSeason,
  resolveSnow,
  stepFlakes,
} from "../lib/seasonal/snow.ts";

const fixed = () => 0.5;

test("snow season is December only", () => {
  assert.equal(isSnowSeason(new Date(2026, 11, 1)), true);
  assert.equal(isSnowSeason(new Date(2026, 11, 31)), true);
  assert.equal(isSnowSeason(new Date(2026, 10, 30)), false);
  assert.equal(isSnowSeason(new Date(2027, 0, 1)), false);
});

test("snow is on in season unless the visitor turned it off", () => {
  assert.equal(resolveSnow({ inSeason: true, stored: null }), true);
  assert.equal(resolveSnow({ inSeason: true, stored: "on" }), true);
  assert.equal(resolveSnow({ inSeason: true, stored: "off" }), false);
  assert.equal(resolveSnow({ inSeason: false, stored: "on" }), false);
});

test("flakes stay within 1 to 2.5px and low opacity", () => {
  const flakes = createFlakes({ count: 50, width: 800, height: 600, random: Math.random });
  assert.equal(flakes.length, 50);
  for (const flake of flakes) {
    assert.ok(flake.r >= 1 && flake.r <= 2.5);
    assert.ok(flake.alpha > 0 && flake.alpha <= 0.5);
  }
});

test("a flake that falls past the bottom respawns at the top", () => {
  const [flake] = createFlakes({ count: 1, width: 800, height: 600, random: fixed });
  flake.y = 605;
  stepFlakes({ flakes: [flake], dt: 0.016, width: 800, height: 600, breeze: null, random: fixed });
  assert.ok(flake.y < 0);
});

test("breeze pushes nearby flakes and leaves far ones alone", () => {
  const near = createFlakes({ count: 1, width: 800, height: 600, random: fixed })[0];
  const far = createFlakes({ count: 1, width: 800, height: 600, random: fixed })[0];
  near.x = 400; near.y = 300;
  far.x = 50; far.y = 50;
  stepFlakes({
    flakes: [near, far],
    dt: 0.016,
    width: 800,
    height: 600,
    breeze: { x: 400, y: 300, vx: 900 },
    random: fixed,
  });
  assert.ok(near.drift > 0);
  assert.equal(far.drift, 0);
});
