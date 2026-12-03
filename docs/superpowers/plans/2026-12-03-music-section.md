# Music section implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Music section with Carl's three favorite songs and one visitor pick that any visitor can replace by searching iTunes.

**Architecture:** Pure parsing and formatting live in `lib/music/` with no `@/` imports, so Node's built-in test runner can load them directly. Server code calls iTunes and Upstash Redis. The page stays static: favorites render on the server with a one day fetch cache, and the visitor slot and search are client components that call two GET route handlers and one server action.

**Tech stack:** Next.js 16.2 App Router, React 19, zod 4, `@upstash/redis` 1.41.1, `@upstash/ratelimit` 2.2.4, framer-motion, sonner, Node 24 `node --test` with native type stripping.

**Spec:** `docs/superpowers/specs/2026-12-03-music-section-design.md`

## Global constraints

- Read the relevant page in `node_modules/next/dist/docs/` before writing route handlers, server actions, or fetch caching.
- pstack `typescript-best-practices`: external data is `unknown` until a zod schema parses it, types come from `z.infer`, no `as` casts, variants use a `kind` discriminant, exhaustive switches use `const _exhaustive: never = x`, functions with two or more parameters take one object.
- pstack `no-comments`: no comments except license headers, external platform behavior we cannot change, public API doc comments, and issue links.
- pstack `unslop` for all UI copy: no em dashes, sentence case, plain words.
- Colors only from the tokens in `app/globals.css`. No new colors.
- Name rule: optional, trimmed, 1 to 24 characters, `^[\p{L}][\p{L} '-]*$` with the `u` flag. Empty after trim becomes `null`.
- Rate limit: 1 pick per IP per sliding 5 minutes, prefix `music:pick`.
- Redis key for the slot: `music:visitor-pick`.
- iTunes search: `entity=song`, `limit=8`, `explicit=No`. Drop results with `trackExplicitness === "explicit"` or no `previewUrl`.
- Favorite ids, in order: `1282018850`, `1799080780`, `716182401`.

## Review focus

1. iTunes is down or returns junk. Search shows "Search is unavailable right now.", favorites show "Songs are unavailable right now.", and the page still renders. Pinned by `parseTracks` junk tests in Task 1 and the failure branches in Tasks 2 and 4.
2. The stored pick is corrupt or from an older shape. It reads as no pick. Pinned by `parseStoredPick` tests in Task 1.
3. A name with HTML, emoji, digits, or only spaces. HTML, emoji and digits are rejected, only spaces becomes `null`. Pinned by `PickNameSchema` tests in Task 1.
4. A query with `&`, `#`, `?`, or non Latin letters. The query is encoded and the search still runs. Pinned by `searchUrl` tests in Task 1.
5. A double click on confirm, or two tabs picking at once. The confirm button is disabled while pending, and the second pick gets the rate limit toast. Checked in the Task 4 browser steps.

---

### Task 1: Track and pick schemas with tests

**Files:**
- Create: `lib/music/schemas.ts`
- Create: `lib/music/itunes-url.ts`
- Create: `lib/music/picked-ago.ts`
- Create: `tests/music.test.mjs`
- Modify: `package.json` (add `"test": "node --test tests/"`)

**Interfaces:**
- Produces from `lib/music/schemas.ts`:
  - `TrackSchema`, `type Track = { trackId: number; title: string; artist: string; artworkUrl: string; previewUrl: string; trackUrl: string }`
  - `parseTracks(payload: unknown): Track[]` reads an iTunes response body `{ results: unknown[] }`. It drops items that fail the schema, are explicit, or lack a preview. Junk input returns `[]`. `artworkUrl` is `artworkUrl100` with `100x100` replaced by `300x300`.
  - `PickNameSchema`: zod schema from `string` to `string | null` per the name rule.
  - `PickInputSchema = z.object({ trackId: z.number().int().positive(), name: PickNameSchema })`, `type PickInput`.
  - `StoredPickSchema = z.object({ track: TrackSchema, name: z.string().nullable(), pickedAt: z.iso.datetime() })`, `type StoredPick`.
  - `parseStoredPick(raw: unknown): StoredPick | null` accepts an object or a JSON string and returns `null` on any failure.
  - `type PickResult = { kind: "picked"; pick: StoredPick } | { kind: "rate-limited"; retryAfterSeconds: number } | { kind: "invalid" } | { kind: "unavailable" }`
- Produces from `lib/music/itunes-url.ts`: `searchUrl(term: string): string`, `lookupUrl(ids: readonly number[]): string`.
- Produces from `lib/music/picked-ago.ts`: `pickedAgo({ pickedAt, now }: { pickedAt: string; now: Date }): string`.
- Node's test runner needs explicit `.ts` extensions on relative imports and tsconfig rejects them, so these files have no relative imports. `itunes-url.ts` and `picked-ago.ts` import nothing. `schemas.ts` imports only `zod`.

- [ ] **Step 1: Write the failing tests in `tests/music.test.mjs`**

Use `node:test` and `node:assert/strict`. Import from `../lib/music/schemas.ts`, `../lib/music/itunes-url.ts`, `../lib/music/picked-ago.ts`.

```js
test("parseTracks keeps clean songs and upsizes artwork", () => {
  const tracks = parseTracks({ results: [song({ trackId: 1 })] });
  assert.equal(tracks.length, 1);
  assert.equal(tracks[0].artworkUrl, "https://is1-ssl.mzstatic.com/a/300x300bb.jpg");
});
test("parseTracks drops explicit songs and songs without a preview", () => {
  const tracks = parseTracks({ results: [
    song({ trackId: 1, trackExplicitness: "explicit" }),
    song({ trackId: 2, previewUrl: undefined }),
  ] });
  assert.deepEqual(tracks, []);
});
test("parseTracks returns [] for junk", () => {
  for (const junk of [null, "x", 42, {}, { results: "x" }, { results: [null, 1] }]) {
    assert.deepEqual(parseTracks(junk), []);
  }
});
test("PickNameSchema", () => {
  assert.equal(PickNameSchema.parse("  Maria "), "Maria");
  assert.equal(PickNameSchema.parse("   "), null);
  assert.equal(PickNameSchema.parse("José O'Neil-Ruiz"), "José O'Neil-Ruiz");
  for (const bad of ["<b>", "Maria1", "🎵", "a".repeat(25), "-Ann"]) {
    assert.equal(PickNameSchema.safeParse(bad).success, false);
  }
});
test("parseStoredPick round trips and rejects corrupt values", () => {
  const pick = { track: clean, name: null, pickedAt: "2026-12-03T10:00:00.000Z" };
  assert.deepEqual(parseStoredPick(JSON.stringify(pick)), pick);
  assert.deepEqual(parseStoredPick(pick), pick);
  for (const bad of ["not json", null, { track: {}, name: null, pickedAt: "x" }]) {
    assert.equal(parseStoredPick(bad), null);
  }
});
test("searchUrl encodes the term", () => {
  const url = new URL(searchUrl("AC/DC & friends #1 日本"));
  assert.equal(url.searchParams.get("term"), "AC/DC & friends #1 日本");
  assert.equal(url.searchParams.get("entity"), "song");
  assert.equal(url.searchParams.get("limit"), "8");
  assert.equal(url.searchParams.get("explicit"), "No");
});
test("lookupUrl joins ids", () => {
  assert.equal(new URL(lookupUrl([1, 2])).searchParams.get("id"), "1,2");
});
test("pickedAgo", () => {
  const now = new Date("2026-12-03T12:00:00Z");
  const at = (iso) => pickedAgo({ pickedAt: iso, now });
  assert.equal(at("2026-12-03T11:59:30Z"), "just now");
  assert.equal(at("2026-12-03T11:59:00Z"), "1 minute ago");
  assert.equal(at("2026-12-03T11:15:00Z"), "45 minutes ago");
  assert.equal(at("2026-12-03T11:00:00Z"), "1 hour ago");
  assert.equal(at("2026-12-01T12:00:00Z"), "2 days ago");
});
```

`song(overrides)` builds a raw iTunes item with `trackId`, `trackName`, `artistName`, `artworkUrl100: "https://is1-ssl.mzstatic.com/a/100x100bb.jpg"`, `previewUrl`, `trackViewUrl`, `trackExplicitness: "notExplicit"`, then spreads `overrides`. `clean` is `parseTracks({ results: [song({ trackId: 9 })] })[0]`.

- [ ] **Step 2: Run `npm test`.** Expected: fails with a module not found error for `lib/music/schemas.ts`.

- [ ] **Step 3: Implement the three files per the Interfaces block.** `parseTracks` parses `{ results }` with `z.object({ results: z.array(z.unknown()) }).safeParse`, then `safeParse`s each item with a raw iTunes item schema and maps it to `Track`.

- [ ] **Step 4: Run `npm test`.** Expected: all tests pass. Then run `npx tsc --noEmit`. Expected: no errors.

- [ ] **Step 5: Commit** `feat(music): track and pick schemas with tests`.

---

### Task 2: Favorites rendered from iTunes

**Files:**
- Create: `lib/music/itunes.ts` (starts with `import "server-only"`; install `server-only` if it is not already resolvable)
- Create: `data/music.ts`
- Create: `components/music/preview-player.tsx`
- Create: `components/music/track-card.tsx`
- Create: `components/sections/music-section.tsx`
- Modify: `data/profile.tsx` (`SECTIONS` gains `"music"` between `"certificates"` and `"contact"`)
- Modify: `components/layout/section-nav.tsx` (`LABELS.music = "Music"`)
- Modify: `app/page.tsx` (render `<MusicSection />` between Certificates and Contact)
- Modify: `next.config.ts` (`images.remotePatterns: [{ protocol: "https", hostname: "*.mzstatic.com" }]`)

**Interfaces:**
- Consumes: `Track`, `parseTracks`, `searchUrl`, `lookupUrl` from Task 1.
- Produces:
  - `lib/music/itunes.ts`: `lookupTracks(ids: readonly number[]): Promise<Track[] | null>` with `next: { revalidate: 86400 }`; `searchTracks(term: string): Promise<Track[] | null>` with `cache: "no-store"`. Both use a 5 second `AbortSignal.timeout` and return `null` on network or HTTP failure. `lookupTracks` returns tracks in the order of `ids`.
  - `data/music.ts`: `export const FAVORITE_TRACK_IDS = [1282018850, 1799080780, 716182401] as const satisfies readonly [number, number, number];`
  - `components/music/preview-player.tsx` (client): `PreviewProvider({ children })` owns one `HTMLAudioElement`. `usePreview(): { playingId: number | null; toggle: (track: Track) => void }`. Starting a track stops the current one. `ended` clears `playingId`.
  - `components/music/track-card.tsx` (client): `TrackCard({ track, size, children? }: { track: Track; size: "lg" | "sm"; children?: React.ReactNode })` shows square art via `next/image`, title, artist, a play or pause button labelled `Play preview of {title} by {artist}` or `Pause preview of {title}`, and `children` under the artist line.
  - `components/sections/music-section.tsx` (server): `<section id="music">` with `SectionHeading title="Music"`, a `h3` "On repeat", a three column grid on `sm` and up, one column below. Wraps everything in `PreviewProvider`. When `lookupTracks` returns `null` or fewer than 3 tracks, renders the tracks it has, and renders "Songs are unavailable right now." when it has none. Leaves a slot for Task 4's `VisitorPick` below the grid.

- [ ] **Step 1: Implement the files above.** Match the heading, border, and spacing classes used in `components/sections/certificates-section.tsx`.
- [ ] **Step 2: Run `npx tsc --noEmit && npx eslint app components hooks data lib && npm test`.** Expected: no errors.
- [ ] **Step 3: Run `npm run build`.** Expected: `/` is still listed as `○ (Static)`.
- [ ] **Step 4: Browser check on `next start -p 3003`.** The three songs show with art in the order Happiness, Loose, Moment of Truth. Play one, then play another: the first stops. The nav lists Music and highlights it when the section is in view, on desktop and at 400px width.
- [ ] **Step 5: Commit** `feat(music): favorite songs with previews`.

---

### Task 3: Storage, search route, pick route, and pick action

**Files:**
- Modify: `package.json` (add `@upstash/redis@1.41.1`, `@upstash/ratelimit@2.2.4`)
- Create: `lib/music/store.ts` (`import "server-only"`)
- Create: `app/api/music/search/route.ts`
- Create: `app/api/music/pick/route.ts`
- Create: `actions/music-actions.ts`
- Create: `.env.example` with empty `UPSTASH_REDIS_REST_URL=` and `UPSTASH_REDIS_REST_TOKEN=`

**Interfaces:**
- Consumes: `searchTracks`, `lookupTracks` from Task 2. `PickInputSchema`, `parseStoredPick`, `StoredPick`, `PickResult` from Task 1.
- Produces:
  - `lib/music/store.ts`: `readPick(): Promise<StoredPick | null>`, `writePick(pick: StoredPick): Promise<void>`, `limitPick(ip: string): Promise<{ kind: "allowed" } | { kind: "limited"; retryAfterSeconds: number }>`, `isStoreConfigured(): boolean`. Both env vars present means configured. When not configured, `readPick` returns `null`. Redis is created with `automaticDeserialization: false` so the raw string goes through `parseStoredPick`.
  - `GET /api/music/search?q=` returns `{ kind: "results", tracks: Track[] }` or `{ kind: "unavailable" }`. A `q` shorter than 2 characters after trim returns `{ kind: "results", tracks: [] }` without calling iTunes.
  - `GET /api/music/pick` returns `{ pick: StoredPick | null }` with `Cache-Control: no-store`.
  - `actions/music-actions.ts`: `pickSong(input: unknown): Promise<PickResult>`. Order: parse with `PickInputSchema`, else `invalid`. Not configured, `unavailable`. Rate limit by IP from `x-forwarded-for` first entry, then `x-real-ip`, then `"anonymous"`, else `rate-limited`. `lookupTracks([trackId])` returns no track, `invalid`. Write `{ track, name, pickedAt: new Date().toISOString() }`, return `picked`. Redis errors return `unavailable`.

- [ ] **Step 1: Install the two packages at the pinned versions.**
- [ ] **Step 2: Implement the files above.**
- [ ] **Step 3: Run `npx tsc --noEmit && npx eslint app components hooks data lib actions && npm test && npm run build`.** Expected: no errors, `/` still `○ (Static)`, `/api/music/search` and `/api/music/pick` listed as `ƒ`.
- [ ] **Step 4: With no Upstash variables set, on `next start -p 3003`:**
  - `curl "localhost:3003/api/music/pick"` returns `{"pick":null}`.
  - `curl "localhost:3003/api/music/search?q=loose%20daniel"` returns `kind` `results` with Daniel Caesar's Loose present.
  - `curl "localhost:3003/api/music/search?q=a"` returns `{"kind":"results","tracks":[]}`.
- [ ] **Step 5: Commit** `feat(music): search and pick endpoints with redis store`.

---

### Task 4: Visitor slot and search UI

**Files:**
- Create: `components/music/visitor-pick.tsx`
- Create: `components/music/song-search.tsx`
- Modify: `components/sections/music-section.tsx` (render `<VisitorPick />` under the favorites, inside `PreviewProvider`)

**Interfaces:**
- Consumes: `TrackCard`, `usePreview` from Task 2. `pickSong`, the two routes from Task 3. `pickedAgo`, `StoredPick`, `PickResult` from Task 1.
- Produces:
  - `VisitorPick()` (client): state `{ kind: "loading" } | { kind: "empty" } | { kind: "picked"; pick: StoredPick } | { kind: "error" }`. Fetches `/api/music/pick` on mount and parses the body with `parseStoredPick`. Shows `h3` "Visitor's pick". `picked` renders `TrackCard size="sm"` with "Picked by {name}, {ago}" or "Picked by a visitor, {ago}". `empty` renders "No visitor pick yet. Pick one below." `error` renders "The visitor pick is unavailable right now." `loading` renders a skeleton the size of a small card using `bg-surface`. The card animates in with `key={pick.pickedAt}`, opacity 0 to 1 and y 8 to 0, `EASE_EXPO`. Renders `<SongSearch onPicked={...} />` below.
  - `SongSearch({ onPicked }: { onPicked: (pick: StoredPick) => void })` (client): input with label "Search a song", placeholder "Song or artist". 300 ms debounce. Aborts the previous request with `AbortController`. Results list of up to 8 rows: small art, title, artist, a "Pick" button. "Pick" opens an inline confirm row for that track only: name input labelled "Your first name (optional)", `maxLength={24}`, a "Pick this song" button, and "Cancel". Confirm calls `pickSong` in `useTransition`. The button is disabled while pending. On `picked`, calls `onPicked`, clears the search, and announces the change in an `aria-live="polite"` region. Toasts: `rate-limited` "You picked a song recently. Try again in {n} minutes." with `n = Math.ceil(retryAfterSeconds / 60)`. `invalid` "That song can't be picked." `unavailable` "Picking is unavailable right now." Search failure shows "Search is unavailable right now." inline. Escape clears the input. Switch on `kind` with an exhaustive `never` default.

- [ ] **Step 1: Implement the two components and wire them in.**
- [ ] **Step 2: Run `npx tsc --noEmit && npx eslint app components hooks data lib actions && npm test && npm run build`.** Expected: no errors, `/` still `○ (Static)`.
- [ ] **Step 3: Browser check without Upstash variables.** Slot shows "No visitor pick yet. Pick one below." Search "happiness" lists results with art. Pick then confirm shows the "Picking is unavailable right now." toast. A search typed while offline shows the inline message. Escape clears.
- [ ] **Step 4: Browser check with Upstash variables, if Carl has provided them.** Pick with name "Maria": the slot updates to "Picked by Maria, just now" without reload, and a second tab shows it after reload. Pick again within 5 minutes: rate limit toast. Double click confirm: one request goes out. Check dark and light themes and 400px width. If the variables are not available, record this step as not run.
- [ ] **Step 5: Commit** `feat(music): visitor pick slot and song search`.

---

### Task 5: Comment and copy pass, final verification

**Files:**
- Modify: any file in `git diff main --name-only` under `app/`, `components/`, `hooks/`, `lib/`, `actions/`, `data/`.

- [ ] **Step 1: Comment pass.** Run `git diff main -U0 | grep -E '^\+.*(//|/\*|\{/\*)'` and remove every added comment that is not a license header, external platform behavior we cannot change, a public API doc comment, or an issue link. Where a removed comment explained our own surprising code, rename or extract so the code says it. Report the deletion count.
- [ ] **Step 2: Copy pass.** Check every user visible string added on this branch against the unslop rules. Fix em dashes, title case, and filler.
- [ ] **Step 3: Run `npx tsc --noEmit && npx eslint app components hooks data lib actions && npm test && npm run build`.** Expected: no errors.
- [ ] **Step 4: Commit** `refactor: remove narrating comments, tighten copy`.
