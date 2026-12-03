import { test } from "node:test";
import assert from "node:assert/strict";

import {
  PickNameSchema,
  parseStoredPick,
  parseTracks,
} from "../lib/music/schemas.ts";
import { lookupUrl, searchUrl } from "../lib/music/itunes-url.ts";
import { pickedAgo } from "../lib/music/picked-ago.ts";

const song = (overrides) => ({
  trackId: 1,
  trackName: "Loose",
  artistName: "Daniel Caesar",
  artworkUrl100: "https://is1-ssl.mzstatic.com/a/100x100bb.jpg",
  previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a",
  trackViewUrl: "https://music.apple.com/track/1",
  trackExplicitness: "notExplicit",
  ...overrides,
});

test("parseTracks keeps clean songs and upsizes artwork", () => {
  const tracks = parseTracks({ results: [song({ trackId: 1 })] });
  assert.equal(tracks.length, 1);
  assert.deepEqual(tracks[0], {
    trackId: 1,
    title: "Loose",
    artist: "Daniel Caesar",
    artworkUrl: "https://is1-ssl.mzstatic.com/a/300x300bb.jpg",
    previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a",
    trackUrl: "https://music.apple.com/track/1",
  });
});

test("parseTracks drops explicit songs and songs without a preview", () => {
  const tracks = parseTracks({
    results: [
      song({ trackId: 1, trackExplicitness: "explicit" }),
      song({ trackId: 2, previewUrl: undefined }),
    ],
  });
  assert.deepEqual(tracks, []);
});

test("parseTracks returns [] for junk", () => {
  for (const junk of [null, "x", 42, {}, { results: "x" }, { results: [null, 1] }]) {
    assert.deepEqual(parseTracks(junk), []);
  }
});

test("PickNameSchema trims, nulls blanks, and rejects unsafe names", () => {
  assert.equal(PickNameSchema.parse("  Maria "), "Maria");
  assert.equal(PickNameSchema.parse("   "), null);
  assert.equal(PickNameSchema.parse(""), null);
  assert.equal(PickNameSchema.parse("José O'Neil-Ruiz"), "José O'Neil-Ruiz");
  for (const bad of ["<b>", "Maria1", "🎵", "a".repeat(25), "-Ann"]) {
    assert.equal(PickNameSchema.safeParse(bad).success, false, bad);
  }
});

test("parseStoredPick round trips and rejects corrupt values", () => {
  const [clean] = parseTracks({ results: [song({ trackId: 9 })] });
  const pick = { track: clean, name: null, pickedAt: "2026-12-03T10:00:00.000Z" };
  assert.deepEqual(parseStoredPick(JSON.stringify(pick)), pick);
  assert.deepEqual(parseStoredPick(pick), pick);
  for (const bad of ["not json", null, { track: {}, name: null, pickedAt: "x" }]) {
    assert.equal(parseStoredPick(bad), null);
  }
});

test("searchUrl encodes the term and pins the filters", () => {
  const url = new URL(searchUrl("AC/DC & friends #1 日本"));
  assert.equal(url.origin + url.pathname, "https://itunes.apple.com/search");
  assert.equal(url.searchParams.get("term"), "AC/DC & friends #1 日本");
  assert.equal(url.searchParams.get("entity"), "song");
  assert.equal(url.searchParams.get("limit"), "8");
  assert.equal(url.searchParams.get("explicit"), "No");
});

test("lookupUrl joins ids", () => {
  const url = new URL(lookupUrl([1, 2]));
  assert.equal(url.origin + url.pathname, "https://itunes.apple.com/lookup");
  assert.equal(url.searchParams.get("id"), "1,2");
});

test("pickedAgo uses the largest whole unit", () => {
  const now = new Date("2026-12-03T12:00:00Z");
  const at = (iso) => pickedAgo({ pickedAt: iso, now });
  assert.equal(at("2026-12-03T11:59:30Z"), "just now");
  assert.equal(at("2026-12-03T11:59:00Z"), "1 minute ago");
  assert.equal(at("2026-12-03T11:15:00Z"), "45 minutes ago");
  assert.equal(at("2026-12-03T11:00:00Z"), "1 hour ago");
  assert.equal(at("2026-12-01T12:00:00Z"), "2 days ago");
  assert.equal(at("2026-12-03T12:05:00Z"), "just now");
});
