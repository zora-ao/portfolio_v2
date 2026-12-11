# Services Section (Home Service) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the four generic service rows with two home-service cards, a 3-step "How it works" strip and one small custom-work line.

**Architecture:** Content lives in `data/profile.tsx` (`services`, new `serviceSteps`); `components/sections/services-section.tsx` renders cards (2-col grid on `lg`), an ordered list of steps (3-col on `sm`+), and the footer line. Existing `InView`/`SectionHeading` motion is reused.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 4, `node --test` source-text tests.

**Spec:** `docs/superpowers/specs/2026-12-11-services-home-service-design.md`

## Global Constraints
- Copy exactly as in the spec's Content section. No prices. No dental/health wording.
- Only theme tokens (`bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`) so light and dark both work.
- Ticks `aria-hidden`; steps are an `<ol>`.

## Review Focus
- Phone width (375px): cards and steps stack, no horizontal overflow — checked in browser.
- Light theme: card text on `--muted` keeps ≥ 4.5:1 — checked in browser.
- Card heights: the demo link sits at the card bottom so the two cards line up — checked in browser.
- Old offers fully gone (no "MVPs", "Figma") — `services.test.mjs`.
- "Start a project" still scrolls to Contact — kept from current code, asserted in test.

---

### Task 1: Home service Services section

**Files:**
- Modify: `data/profile.tsx` (`services`, add `serviceSteps`)
- Modify: `components/sections/services-section.tsx`
- Test: `tests/services.test.mjs`

**Interfaces:**
- Produces: `services: { title: string; meta: string; description: string; includes: string[]; href?: string; linkLabel?: string }[]` and `serviceSteps: { title: string; body: string }[]`.

- [ ] **Step 1: Write failing tests** in `tests/services.test.mjs` (read sources as text):
  - `two home service offers with exact titles and meta` — titles "Quote-ready website", "AI chat & booking assistant"; metas "About 7 days · free preview", "First setup free".
  - `checklists match the spec` — the six `includes` strings.
  - `three how-it-works steps` — "Free preview", "Your feedback", "Launch" with spec bodies.
  - `old offers removed` — no "MVPs", "Figma", "Frontend & Performance", no `₱`/`$` price.
  - `section renders cards, ordered steps and the custom line` — section source has `serviceSteps`, `<ol`, `aria-hidden` on the tick, `bg-muted`, `lg:grid-cols-2`, "Need something custom, like a web app or dashboard? Ask me.", and `scrollToSection("contact")`.
- [ ] **Step 2: Run** `node --test tests/services.test.mjs` — Expected: FAIL (5 failing).
- [ ] **Step 3: Implement** data and section per spec.
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Browser check** desktop 1280×800, phone 375×812, light theme; then `npx eslint` on changed files and `npm run build`.
- [ ] **Step 6: Commit** `feat: home service Services cards and how it works`.
