# AI Assistants Page Implementation Plan

> **For agentic workers:** executed inline (superpowers:executing-plans).

**Goal:** add `/ai-assistants` to the portfolio, plus a service card and two project rows that point to it.

**Architecture:** page content lives in a plain data module `data/ai-assistants.ts` (node-testable, no `@/` imports); a server page renders it with the portfolio's existing styling.

**Tech Stack:** Next.js 16.2 App Router, React 19, Tailwind 4, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-11-ai-assistants-page-design.md`

## Global Constraints
- English only; no prices; fictional-business note visible.
- A demo with `url: null` shows "Demo coming soon" and no link.
- Demo links open in a new tab with `rel="noopener noreferrer"`.

## Review Focus
- Demo with no public URL → no dead link (covered by `demoLink` test).
- Mobile 375px → no sideways scroll (browser check).
- Contact CTA reaches the contact form from another route (`/#contact`).

### Task 1: Content data + tests
Files: create `data/ai-assistants.ts`, `tests/ai-assistants.test.mjs`.
Produces: `AI_PAGE_PATH = "/ai-assistants"`, `demos: Demo[]` (`{id, name, kind, country, blurb, highlights[], url: string|null, image}`), `steps` (3), `offer`, `demoLink(demo): {href,label}|null`.
Tests: two demos (salon + dental); every url is null or https; `demoLink` null for null url; steps length 3; no currency symbols or prices in any copy.

### Task 2: Page `/ai-assistants`
Files: create `app/ai-assistants/page.tsx` (metadata), add to `app/sitemap.ts`.
Sections: back link, headline, demo cards, how it works, offer + contact CTA (`/#contact`), fictional note.

### Task 3: Home page links
Files: `data/profile.tsx` (4th service with `href`), `components/sections/services-section.tsx` (link when `href`), `data/projects.ts` (two rows; `live` only when url exists), screenshots in `public/projects_img/`.

### Task 4: Verify
`npm test`, `npm run lint`, `npm run build`; browser check at 1280 and 375.
