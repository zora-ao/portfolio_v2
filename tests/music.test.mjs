import { test } from "node:test";
import assert from "node:assert/strict";

import { parseTracks } from "../lib/music/schemas.ts";
import { lookupUrl } from "../lib/music/itunes-url.ts";
import { resolveFavorites } from "../lib/music/favorites.ts";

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

test("lookupUrl joins ids", () => {
  const url = new URL(lookupUrl([1, 2]));
  assert.equal(url.origin + url.pathname, "https://itunes.apple.com/lookup");
  assert.equal(url.searchParams.get("id"), "1,2");
});

const saved = (trackId, title) => ({
  trackId,
  title,
  artist: "Artist",
  artworkUrl: "https://is1-ssl.mzstatic.com/a/300x300bb.jpg",
  previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a",
  trackUrl: "https://music.apple.com/t",
});

test("resolveFavorites falls back to the snapshot when iTunes fails or misses an id", () => {
  const snapshot = [saved(1, "Saved 1"), saved(2, "Saved 2"), saved(3, "Saved 3")];
  const ids = [1, 2, 3];
  assert.deepEqual(resolveFavorites({ ids, fetched: null, snapshot }), snapshot);
  assert.deepEqual(resolveFavorites({ ids, fetched: [], snapshot }), snapshot);
  assert.deepEqual(
    resolveFavorites({ ids, fetched: [saved(3, "Live 3"), saved(1, "Live 1")], snapshot }).map((t) => t.title),
    ["Live 1", "Saved 2", "Live 3"]
  );
});
