import { test } from "node:test";
import assert from "node:assert/strict";

import { checkSpam, createRateLimiter, MIN_FILL_MS } from "../lib/contact/spam.ts";

test("a filled honeypot is a bot", () => {
  const verdict = checkSpam({ honeypot: "https://spam.example", startedAt: 0, now: 60_000 });
  assert.deepEqual(verdict, { kind: "bot", reason: "honeypot" });
});

test("a whitespace-only honeypot is still treated as empty", () => {
  const verdict = checkSpam({ honeypot: "   ", startedAt: 0, now: 60_000 });
  assert.deepEqual(verdict, { kind: "ok" });
});

test("submitting faster than the minimum fill time is a bot", () => {
  const verdict = checkSpam({ honeypot: "", startedAt: 10_000, now: 10_000 + MIN_FILL_MS - 1 });
  assert.deepEqual(verdict, { kind: "bot", reason: "too-fast" });
});

test("a start time in the future is a bot", () => {
  const verdict = checkSpam({ honeypot: "", startedAt: 90_000, now: 60_000 });
  assert.deepEqual(verdict, { kind: "bot", reason: "too-fast" });
});

test("a normal submission passes", () => {
  const verdict = checkSpam({ honeypot: "", startedAt: 0, now: MIN_FILL_MS });
  assert.deepEqual(verdict, { kind: "ok" });
});

test("rate limiter allows up to the limit, then blocks", () => {
  const limiter = createRateLimiter({ limit: 3, windowMs: 600_000 });
  assert.equal(limiter.allow({ key: "a", now: 0 }), true);
  assert.equal(limiter.allow({ key: "a", now: 1 }), true);
  assert.equal(limiter.allow({ key: "a", now: 2 }), true);
  assert.equal(limiter.allow({ key: "a", now: 3 }), false);
});

test("rate limiter tracks each key separately", () => {
  const limiter = createRateLimiter({ limit: 1, windowMs: 600_000 });
  assert.equal(limiter.allow({ key: "a", now: 0 }), true);
  assert.equal(limiter.allow({ key: "b", now: 0 }), true);
  assert.equal(limiter.allow({ key: "a", now: 1 }), false);
});

test("rate limiter allows again once the window passes", () => {
  const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
  assert.equal(limiter.allow({ key: "a", now: 0 }), true);
  assert.equal(limiter.allow({ key: "a", now: 999 }), false);
  assert.equal(limiter.allow({ key: "a", now: 1000 }), true);
});
