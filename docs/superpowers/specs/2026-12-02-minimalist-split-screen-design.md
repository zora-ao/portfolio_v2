# Minimalist split-screen redesign

## Intent

Carl wants the portfolio to feel minimalist, with standout animations and
transitions. The pixel-style decoration (the pixel-transition avatar) is
explicitly out. The layout may change. He chose a split screen: identity and
navigation stay fixed on the left, and all content scrolls on the right.

## Goals

- Calm, typographic, low-chrome look: whitespace, hairline dividers, almost no
  boxed cards.
- Motion is the "cool" part: an intro on load, reveals on scroll, a live nav
  indicator, and rich hover states on projects.
- One continuous scroll replaces the tab switcher.
- Works well on phones as a single column.

## Non-goals

- No changes to content or data (`data/projects.ts`, `data/certificates.ts`).
- No changes to the contact server action or schema.
- No dependency cleanup beyond what the new UI stops importing.

## Anti-goals

- Decoration for its own sake: dotted/pixel backgrounds, glows, heavy borders.
- Animations that block reading or loop constantly, or that ignore
  `prefers-reduced-motion`.

## Approaches considered

1. **One long scrolling page** with a big hero. It offers the most room for
   motion, but it's the biggest rewrite and the identity doesn't stay on screen.
2. **Keep the tabs and strip the styling.** It's the cheapest, but the page
   never scrolls, so motion is limited to tab switches.
3. **Split screen (chosen).** A sticky left column holds the name, role, nav
   and socials, and the right column scrolls. It builds on the current
   left-column layout and supports scroll-driven animation.

## Design

### Layout

- **Desktop (≥1024px):** a centered `max-w-6xl` grid of about `[380px_1fr]`.
  The window itself scrolls (not an inner div) so the left column can be
  `sticky top-0 h-screen`.
- **Left column, top to bottom:**
  - small round profile photo (`/profile.png`)
  - name (large)
  - role
  - one-line bio
  - section nav (About, Projects, Certificates, Contact)
  - bottom row: social icons, resume link, theme toggle
- **Right column:** stacked sections with ids `about`, `projects`,
  `certificates` and `contact`, with generous vertical spacing.
- **Mobile (<1024px):** a single column. The left-column block becomes the top
  of the page. A slim sticky top bar (name + theme toggle) appears after that
  block scrolls away. It has no bottom nav.

### Sections

- **About:** the three bio paragraphs as plain text; stats as an inline row of
  mono numbers (4+ certs · 5+ projects · since 2025); the timeline as a
  minimal year/title/description list with a thin rule; the tech stack as a
  wrapped list of small icon + name items (the old Skills card, de-boxed).
- **Projects:** numbered rows (`01`, `02` …) showing title, category, short
  description, tech names and a ↗ link. Hovering a row on desktop shows the
  project image in a floating preview that follows the cursor with a spring.
  Clicking a row opens the existing image preview dialog, and the GitHub/live
  link opens the repo.
- **Certificates:** rows showing name, issuer and year, with an arrow, linking
  to `/certificates/[slug]`.
- **Contact:** a short line of text, links (Email, GitHub, LinkedIn) as
  underlined text links, and the existing form restyled with underline-only
  inputs and no card.
- **Certificate detail page:** restyled to match, with a "← Back" link and
  plain typography. Its structure stays the same.

### Visual system

- Neutral monochrome: a near-black background with an off-white foreground in
  dark mode (still the default), and the inverse in light mode. The cyan brand
  stays as the **only** accent, used sparingly for the active nav, link hovers
  and focus rings.
- Type: Geist Sans for everything, and Geist Mono for small labels, numbers,
  years and section indices. Drop Inter.
- Section headings are small, uppercase, in mono with a leading index
  (e.g. `01 — About`).

### Motion (framer-motion, shared `EASE_EXPO`)

- **Intro on load:** words in the name rise from behind a mask, staggered. The
  rest of the left column fades up in sequence.
- **Scroll reveals:** section headings use a mask/clip reveal, and content
  fades and rises with a stagger, once per element.
- **Nav indicator:** each nav item has a short line before it. The active
  item's line extends and brightens, the text shifts slightly, and the active
  state follows scroll position (IntersectionObserver). Clicking an item
  smooth-scrolls to its section.
- **Hover:** project rows shift their title and dim their siblings, the
  floating image preview springs in, and links draw an underline from the left.
- **Theme toggle:** keep the existing animated toggler.
- `MotionConfig reducedMotion="user"` plus the existing CSS kill-switch.

### Removed

`PixelTransition`, `DotPattern`, `BlurText`/`FadeContent` (if unused), the tab
state, the `Section` type's `"profile"` value, `BottomNav`, `RightContainer`,
and the card-based `ProfileCard`/`SkillsCard`.

### Kept

The flying robot mascot (unchanged), the contact form logic, the image
preview dialog, the certificate data and pages, and the toaster.

## Left to the builder

Component file names and splitting, exact spacing and type scale, spring
values, and how the cursor-follow preview is positioned. Read the bundled
Next.js docs in `node_modules/next/dist/docs/` before touching
app/router code (per `AGENTS.md`).
