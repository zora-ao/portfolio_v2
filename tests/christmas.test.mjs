import { test } from "node:test";
import assert from "node:assert/strict";

import { christmasCountdown } from "../lib/seasonal/christmas.ts";

test("off season outside December", () => {
  assert.deepEqual(christmasCountdown(new Date(2026, 10, 30, 23, 59)), { kind: "off-season" });
  assert.deepEqual(christmasCountdown(new Date(2027, 0, 1)), { kind: "off-season" });
});

test("counts days, hours, minutes and seconds to local midnight on the 25th", () => {
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 3, 14, 18, 53)), {
    kind: "counting",
    days: 21,
    hours: 9,
    minutes: 41,
    seconds: 7,
  });
});

test("keeps counting through Christmas Eve", () => {
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 24, 23, 59, 59)), {
    kind: "counting",
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 1,
  });
});

test("it is Christmas for the whole of the 25th", () => {
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 25)), { kind: "christmas" });
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 25, 23, 59, 59)), { kind: "christmas" });
});

test("after Christmas until the year ends", () => {
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 26)), { kind: "after" });
  assert.deepEqual(christmasCountdown(new Date(2026, 11, 31, 23, 59)), { kind: "after" });
});

test("partial seconds never show a minute too few", () => {
  const now = new Date(2026, 11, 24, 23, 58, 0, 500);
  assert.deepEqual(christmasCountdown(now), {
    kind: "counting",
    days: 0,
    hours: 0,
    minutes: 1,
    seconds: 59,
  });
});
