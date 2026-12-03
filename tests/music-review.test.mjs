import { test } from "node:test";
import assert from "node:assert/strict";

import { PickNameSchema } from "../lib/music/schemas.ts";
import { resolveFavorites } from "../lib/music/favorites.ts";
import { clientKey } from "../lib/music/client-key.ts";
import { runPick } from "../lib/music/run-pick.ts";

const track = (trackId, title = `Song ${trackId}`) => ({
  trackId,
  title,
  artist: "Artist",
  artworkUrl: "https://is1-ssl.mzstatic.com/a/300x300bb.jpg",
  previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a",
  trackUrl: "https://music.apple.com/t",
});

test("resolveFavorites falls back to the snapshot when iTunes fails or misses an id", () => {
  const snapshot = [track(1, "Saved 1"), track(2, "Saved 2"), track(3, "Saved 3")];
  const ids = [1, 2, 3];
  assert.deepEqual(resolveFavorites({ ids, fetched: null, snapshot }), snapshot);
  assert.deepEqual(resolveFavorites({ ids, fetched: [], snapshot }), snapshot);
  assert.deepEqual(
    resolveFavorites({ ids, fetched: [track(3, "Live 3"), track(1, "Live 1")], snapshot }).map((t) => t.title),
    ["Live 1", "Saved 2", "Live 3"]
  );
});

test("clientKey trusts x-real-ip, else the rightmost forwarded hop", () => {
  assert.equal(clientKey({ forwardedFor: "6.6.6.6, 1.2.3.4", realIp: "9.9.9.9" }), "9.9.9.9");
  assert.equal(clientKey({ forwardedFor: "6.6.6.6, 1.2.3.4", realIp: null }), "1.2.3.4");
  assert.equal(clientKey({ forwardedFor: null, realIp: null }), "anonymous");
});

test("clientKey groups IPv6 clients by their /64", () => {
  assert.equal(clientKey({ forwardedFor: null, realIp: "2001:db8:1:2:aaaa::1" }), "2001:db8:1:2::/64");
  assert.equal(clientKey({ forwardedFor: null, realIp: "2001:db8:1:2:bbbb:cccc:dddd:eeee" }), "2001:db8:1:2::/64");
  assert.equal(clientKey({ forwardedFor: null, realIp: "2001:db8::1" }), "2001:db8:0:0::/64");
});

function deps({ lookup, limitKind = "allowed" }) {
  const calls = { limit: 0, writes: [] };
  return {
    calls,
    lookup: async () => lookup,
    limit: async () => {
      calls.limit += 1;
      return limitKind === "allowed" ? { kind: "allowed" } : { kind: "limited", retryAfterSeconds: 120 };
    },
    write: async (pick) => {
      calls.writes.push(pick);
    },
    now: () => new Date("2026-12-03T12:00:00.000Z"),
  };
}

test("runPick reports an iTunes outage as unavailable and keeps the visitor's allowance", async () => {
  const d = deps({ lookup: null });
  assert.deepEqual(await runPick({ trackId: 1, name: null, ...d }), { kind: "unavailable" });
  assert.equal(d.calls.limit, 0);
});

test("runPick rejects an unknown or filtered track without spending the allowance", async () => {
  const d = deps({ lookup: [] });
  assert.deepEqual(await runPick({ trackId: 1, name: null, ...d }), { kind: "invalid" });
  assert.equal(d.calls.limit, 0);
});

test("runPick rate limits after a successful lookup", async () => {
  const d = deps({ lookup: [track(1)], limitKind: "limited" });
  assert.deepEqual(await runPick({ trackId: 1, name: null, ...d }), { kind: "rate-limited", retryAfterSeconds: 120 });
  assert.equal(d.calls.writes.length, 0);
});

test("runPick writes and returns the pick", async () => {
  const d = deps({ lookup: [track(1)] });
  const result = await runPick({ trackId: 1, name: "Maria", ...d });
  const pick = { track: track(1), name: "Maria", pickedAt: "2026-12-03T12:00:00.000Z" };
  assert.deepEqual(result, { kind: "picked", pick });
  assert.deepEqual(d.calls.writes, [pick]);
});

test("PickNameSchema accepts names with combining marks and normalizes to NFC", () => {
  assert.equal(PickNameSchema.parse("प्रिया"), "प्रिया");
  assert.equal(PickNameSchema.parse("தமிழ்"), "தமிழ்");
  assert.equal(PickNameSchema.parse("Zoë"), "Zoë");
});
