# Music section design

## Intent

Carl wants the portfolio to show three of his favorite songs. Visitors can also search for a song and pick it. The pick appears next to his three songs until the next visitor picks a different one. The section shows a bit of his personality, and the single visitor slot makes the page feel visited.

## Goals

- Show Carl's three favorite songs with cover art, title, artist, and a 30 second preview.
- Show one visitor pick with cover art, title, artist, preview, the picker's optional first name, and how long ago it was picked.
- Let any visitor search a song catalog and pick a result. The pick replaces the current visitor pick for every visitor.

## Non-goals

- No history of past picks. One slot only.
- No visitor accounts or sign-in.
- No full song playback. Previews only.
- No admin screen. Carl changes his favorites by editing a data file.

## Anti-goals

These would make the feature a failure even if it works:

- Visitors can put free text on the page beyond a short first name.
- One visitor can hold the slot by picking again and again.
- Explicit songs appear in search results or in the slot.
- The section adds visual noise that breaks the black and white minimalist design.
- The rest of the page stops being statically rendered.

## Constraints

- Next.js 16.2 App Router. Read `node_modules/next/dist/docs/` before writing Next code.
- Code follows the pstack `typescript-best-practices` skill: zod schemas at every boundary with inferred types, no `as` casts, discriminated unions with a `kind` field, object arguments.
- Code follows the pstack `no-comments` skill. Comments survive only for license headers, external platform behavior we cannot change, public API doc comments, and issue links.
- UI copy follows the pstack `unslop` skill.
- The site has no database today. Nothing links the repo to a host, so storage must work on any host.
- Design system: pure black and white tokens in `app/globals.css`, Schibsted Grotesk, motion through framer-motion with `MotionConfig reducedMotion="user"`.

## Approaches

1. **Redis key value store, picked.** The slot is one key, and the rate limit is a library on the same store. Upstash Redis has a free tier, works on any host, and connects through the Vercel Marketplace if the site moves there.
2. **Postgres, for example Neon.** It works, but it is a full database for one row. It is worth it only if pick history becomes a goal.
3. **JSON file in blob storage.** Caching can serve an old pick, two picks at the same moment overwrite each other, and rate limiting has to be built by hand.

Carl left the storage choice to me. Option 1 fits a one slot feature with a rate limit.

## Decisions

### Placement

A new `Music` section sits between Certificates and Contact. `SECTIONS` in `data/profile.tsx` gains `music`, so the desktop sidebar nav and the mobile top bar list it.

### Song catalog

Apple's iTunes Search API. It needs no key and returns cover art, a preview URL, and explicitness.

- Search: `https://itunes.apple.com/search?term=<q>&entity=song&limit=8&explicit=No`.
- Lookup: `https://itunes.apple.com/lookup?id=<ids>`.
- The server calls the API. The browser never calls it directly.
- Responses are `unknown` until parsed by a zod schema into a `Track` domain type: `trackId`, `title`, `artist`, `artworkUrl`, `previewUrl`, `trackUrl`.
- A result with `trackExplicitness === "explicit"` or without a `previewUrl` is dropped.
- Artwork comes from `*.mzstatic.com`. Add it to `images.remotePatterns` in `next.config.ts` and request the 300x300 size by rewriting the `100x100` segment of `artworkUrl100`.

### Carl's favorites

- `data/music.ts` holds a tuple of exactly three iTunes track ids, typed so that a fourth id or a missing id fails to compile.
- The section resolves them with one lookup call cached for a day.
- If the lookup fails, the favorites render as a quiet "Songs are unavailable right now" line instead of breaking the page.

### Visitor pick

- Stored in Redis under one key as JSON: `{ track: Track, name: string | null, pickedAt: ISO string }`.
- The stored JSON is parsed with a zod schema on every read. A bad value reads as no pick.
- The visitor slot state is a discriminated union: `{ kind: "loading" }`, `{ kind: "empty" }`, `{ kind: "picked", pick }`, `{ kind: "error" }`.
- Reads go through a GET route handler with no caching. The visitor slot is a client component that fetches on mount, so the page itself stays static.
- After a successful pick, the slot updates from the action's result without a refetch.

### Picking

- A server action takes `{ trackId, name }`.
- The server looks the track up again by id and ignores any track details from the client. This blocks forged titles.
- `name` is optional, trimmed, 1 to 24 characters, letters from any language, spaces, apostrophes and hyphens only. An empty string becomes `null`.
- Rate limit: one pick per IP every 5 minutes, through `@upstash/ratelimit` with a sliding window. The IP comes from `x-forwarded-for`, falling back to `x-real-ip`.
- The action returns a discriminated union: `{ kind: "picked", pick }`, `{ kind: "rate-limited", retryAfterSeconds }`, `{ kind: "invalid" }`, `{ kind: "unavailable" }`.
- The UI shows a `sonner` toast for every result except `picked`.

### Search UI

- One text input with a 300 ms debounce. Queries shorter than 2 characters do not search.
- Up to 8 results. Each row shows small art, title, artist, and a "Pick" button.
- Choosing "Pick" reveals the optional first name field and a confirm button in place, so a stray click never replaces the slot.
- Keyboard: results are a list of buttons. Escape clears the search.

### Previews

- One shared audio element for the whole section, so starting a preview stops any other.
- Each song shows a play or pause button with an accessible label naming the song.
- No autoplay.

### Look

```
Music

On repeat
 [art]  Title          [art]  Title          [art]  Title
        Artist  play          Artist  play          Artist  play

Visitor's pick
 [art]  Title
        Artist  play
        Picked by Maria, 2 hours ago

 Search a song...
```

- Same tokens, type scale, and row borders as Projects and Certificates.
- Cover art is square with the site radius. No color tints or overlays.
- When the slot changes, the new pick fades and rises in with the existing `EASE_EXPO`.

### Missing configuration

If the Redis environment variables are missing, the slot shows "No visitor pick yet" and picking returns `unavailable`. The build and the rest of the page still work. This keeps local development possible without an account.

### Environment

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, read through `Redis.fromEnv()`.
- Carl creates the Upstash database himself and adds the two variables to `.env.local` and to the host.

### Carl's songs

| Song | Artist | Album | iTunes track id |
|------|--------|-------|-----------------|
| Happiness | Rex Orange County | Apricot Princess | 1282018850 |
| Loose | Daniel Caesar | Freudian | 1799080780 |
| Moment of Truth | FM Static | Critically Ashamed | 716182401 |

All three are `notExplicit` and have a preview URL, checked on 2026-12-03.

## Left to the builder

- File layout under `components/music/`, `lib/music/`, `actions/`, and `app/api/music/`.
- The relative time format.
- Loading skeleton details within the black and white tokens.
- Verification: no test runner exists. Verify with `tsc`, `eslint`, `next build`, and a browser check of search, pick, rate limit, preview switching, and both themes.
