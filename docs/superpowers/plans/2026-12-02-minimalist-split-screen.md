# Minimalist Split-Screen Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the tabbed, card-heavy portfolio with a minimalist split-screen page: a sticky identity/nav column on the left and one continuous scroll of sections on the right, driven by framer-motion animations.

**Architecture:** `app/page.tsx` renders a two-column grid. The window scrolls, so the left `<Sidebar>` is `sticky top-0 h-screen`. Sections carry ids (`about`, `projects`, `certificates`, `contact`). `useActiveSection` (IntersectionObserver) feeds the nav indicator. Shared motion primitives live in `components/motion/`. Static copy moves into `data/profile.ts`.

**Tech Stack:** Next.js 16.2 (App Router), React 19, Tailwind v4, framer-motion 12, next-themes, Geist fonts.

**Spec:** `docs/superpowers/specs/2026-12-02-minimalist-split-screen-design.md`

## Global Constraints

- Read the relevant page in `node_modules/next/dist/docs/` before touching `app/` routing or layout code (AGENTS.md).
- The repo has no test runner, so **verification = `npx tsc --noEmit` + `npm run lint` + `npm run build` all pass**, plus the browser check in Task 7. Do not add a test framework.
- Motion: framer-motion only, with the shared `EASE_EXPO` from `lib/animations.ts`. Animate transform/opacity/clip-path only. Rely on the `MotionConfig reducedMotion="user"` already in `components/providers/theme-provider.tsx`.
- Colors come from tokens in `app/globals.css`. The cyan brand is the only accent, used for the active nav, link hovers and focus rings. No hardcoded hex values in components.
- Fonts: Geist Sans for everything, Geist Mono for labels, numbers, years and section indices. Remove Inter.
- No boxed `Card` components on the home page. Use whitespace and `border-border` hairlines instead.
- Do not change `data/projects.ts`, `data/certificates.ts`, `actions/`, `lib/schemas/`, or `components/flying-robot.tsx`.
- Commit at the end of each task with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Deep links:** `/#certificates` (the back link from a certificate page) must land on that section with its heading visible, and the nav must show it as active.
2. **Reduced motion:** with `prefers-reduced-motion: reduce`, all content must be visible. Nothing may stay stuck at `opacity: 0` or clipped.
3. **Last section at page bottom:** when Contact is short, scrolling to the very bottom must still make `contact` the active nav item.
4. **Touch / no-hover devices:** no cursor-follow preview appears. Tapping a project row opens the image dialog.
5. **Light theme:** muted text, hairlines and the accent must stay legible on the light background.

Each of these is checked in the owning task's verification step and again in Task 7.

---

### Task 1: Tokens, fonts, motion primitives, content data

**Files:**
- Modify: `app/globals.css` (tokens; remove `drift`/`glow-in` keyframes and their utilities; add `.link-underline`)
- Modify: `app/layout.tsx` (drop Inter; set `font-sans` to Geist)
- Modify: `lib/animations.ts` (add `maskReveal` variants)
- Create: `components/motion/reveal.tsx`
- Create: `data/profile.ts`

**Interfaces:**
- Produces, in `data/profile.ts`:
  - `export const SECTIONS = ["about","projects","certificates","contact"] as const; export type SectionId = typeof SECTIONS[number];`
  - `profile: { name: string; role: string; bio: string; quote: { text: string; author: string }; avatar: "/profile.png"; email: string; resume: "/resume.pdf" }`
  - `socials: { label: string; href: string; icon: IconType }[]`, with GitHub, Instagram, Facebook and LinkedIn copied from the current `profile-card.tsx` and `contact-section.tsx` (the LinkedIn icon can stay an inline SVG component exported from here as `LinkedInIcon`)
  - `aboutParagraphs: string[]` (the 3 paragraphs from `about-section.tsx`), `stats: { value: string; label: string }[]`, `timeline: { year: string; title: string; description: string }[]`, and `skills: { name: string; icon: IconType }[]`, all copied verbatim from the current components
- Produces, in `components/motion/reveal.tsx` (all `"use client"`):
  - `Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string })`: fades up 16px when in view, `once: true`, margin `-10% 0px`
  - `MaskText({ text, as = "span", className, delay = 0, stagger = 0.06 }: {...})`: splits `text` by spaces, each word inside `overflow-hidden inline-block`, rises from `y: "110%"`. Animates on mount (used for the intro).
  - `SectionHeading({ index, title }: { index: string; title: string })`: mono uppercase `"{index} — {title}"`, revealed by `clip-path: inset(0 100% 0 0)` → `inset(0 0% 0 0)` when in view
- Token values:
  - dark: `--background: oklch(0.145 0 0)`, `--foreground: oklch(0.96 0 0)`, `--muted-foreground: oklch(0.62 0 0)`, `--border: oklch(1 0 0 / 9%)`
  - light: `--background: oklch(0.985 0 0)`, `--foreground: oklch(0.16 0 0)`, `--muted-foreground: oklch(0.48 0 0)`, `--border: oklch(0 0 0 / 9%)`
  - Keep the brand tokens as they are.
- `.link-underline`: a `background-image` underline in `currentColor`, `background-size` 0→100% from the left on hover/focus-visible, 300ms `cubic-bezier(0.22,1,0.36,1)`.

- [ ] **Step 1:** Make the edits above. The old components still import things like `animate-drift`, so leave those class names in JSX harmlessly. Task 6 deletes those files.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint`. Expected: no errors.
- [ ] **Step 3:** Commit `feat: minimalist tokens, motion primitives and profile data`.

---

### Task 2: Active-section hook and Sidebar (with nav)

**Files:**
- Create: `hooks/use-active-section.ts`
- Create: `components/layout/section-nav.tsx`
- Create: `components/layout/sidebar.tsx`

**Interfaces:**
- Consumes: `SECTIONS`, `SectionId`, `profile` and `socials` from `data/profile.ts`; `MaskText` and `Reveal`; `AnimatedThemeToggler` from `components/ui/animated-theme-toggler.tsx` (wired to `useTheme()` exactly as the current `navigation.tsx` does)
- Produces:
  - `useActiveSection(ids: readonly string[]): string`
  - `SectionNav({ active }: { active: SectionId })`
  - `Sidebar()` (the default export), which calls the hook itself

**Hook behaviour:**
- Observe each `#id` with `rootMargin: "-40% 0px -55% 0px"`. The last intersecting id wins.
- On scroll, if `window.innerHeight + scrollY >= document.body.scrollHeight - 2`, return the last id. This covers Review Focus 3.
- Initial value: the id from `location.hash` if valid, otherwise `ids[0]`.

**Nav behaviour:**
- Each item is `<a href="#id">` containing a line span and a label.
- The line is `w-8` when inactive and `w-16 bg-foreground` when active, animated with a framer `animate={{ width }}` and EASE_EXPO, 0.4s.
- The active label is `text-foreground` with `x: 4`. Hovering an inactive item extends its line to `w-12`.
- Clicking calls `scrollIntoView({ behavior: "smooth" })` and `history.replaceState` with the hash.

**Sidebar layout:**
- `<aside className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between py-16 lg:py-24">`
- Top block: avatar (`h-14 w-14 rounded-full`, next/image), `MaskText` name (`text-4xl lg:text-5xl font-semibold tracking-tight`), role, bio, quote (`text-xs italic text-muted-foreground`), then `SectionNav` (`hidden lg:flex`).
- Bottom row: social icons (`h-4 w-4`, `text-muted-foreground hover:text-foreground`), a "Resume ↗" `link-underline` link in mono, and the theme toggler.
- Intro: the top-block children are wrapped in `Reveal` with delays of 0.2, 0.3, 0.4… after the name.

- [ ] **Step 1:** Implement the three files.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint`. Expected: no errors.
- [ ] **Step 3:** Commit `feat: sidebar with scroll-tracked section nav`.

---

### Task 3: About and Certificates sections

**Files:**
- Rewrite: `components/sections/about-section.tsx`
- Rewrite: `components/sections/certificates-section.tsx`

**Interfaces:**
- Consumes: `SectionHeading`, `Reveal`; `aboutParagraphs`, `stats`, `timeline` and `skills`; `certificates` from `data/certificates.ts`
- Produces: `AboutSection()` and `CertificatesSection()`, each rooting at `<section id="about|certificates" className="scroll-mt-24 py-16 lg:py-24">`

**About:**
- `SectionHeading index="01" title="About"`
- The paragraphs as `text-base leading-relaxed text-muted-foreground`, each wrapped in `Reveal`
- The stats row: mono values plus small labels, separated by `·`
- A "Experience" sub-label, then the timeline as rows: a mono year column (`w-16`) and a title + description column, separated by `border-t border-border`
- A "Stack" sub-label, then the skills as a wrap of `icon + name`, `text-sm text-muted-foreground hover:text-foreground`. Stagger them with `staggerContainer`/`staggerChild`.

**Certificates:**
- `SectionHeading index="03" title="Certificates"`
- Each certificate is a `<Link href="/certificates/{slug}">` row:
  - layout: `group flex items-baseline justify-between border-t border-border py-5`
  - left: name (`group-hover:text-brand` transition) and issuer in mono muted
  - right: the year in mono, then `ArrowUpRight`, which translates `+2px,-2px` on hover
- Each row is wrapped in `Reveal` with `delay = index * 0.05`.

- [ ] **Step 1:** Implement both files.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint`. Expected: no errors.
- [ ] **Step 3:** Commit `feat: minimalist about and certificates sections`.

---

### Task 4: Projects section with cursor-follow preview

**Files:**
- Rewrite: `components/sections/projects-section.tsx`
- Create: `components/projects/project-row.tsx`
- Create: `components/projects/cursor-preview.tsx`
- Keep: `components/image-preview-dialog.tsx` (unchanged API)

**Interfaces:**
- Consumes: `projects` and the `Project` type; `ImagePreviewDialog({ image, title, category, onClose })`
- Produces:
  - `ProjectRow({ project, index, dimmed, onHover, onSelect }: { project: Project; index: number; dimmed: boolean; onHover: (p: Project | null) => void; onSelect: (p: Project) => void })`
  - `CursorPreview({ project }: { project: Project | null })`
  - `ProjectsSection()`, rooted at `<section id="projects" ...>` with `SectionHeading index="02" title="Projects"`

**Row:**
- A `<div role="button" tabIndex={0}>` with Enter/Space → `onSelect`.
- Layout: mono index `01`, then title (`text-xl`) and category, then the description and tech names in mono `·`-separated text, then a GitHub/live `↗` anchor. The anchor calls `stopPropagation` so it doesn't open the dialog.
- `dimmed` → `opacity-40`.
- On hover the title shifts `x: 6`.
- `onMouseEnter`/`onMouseLeave` call `onHover`.

**CursorPreview:**
- Render only when `window.matchMedia("(hover: hover) and (pointer: fine)").matches`. This covers Review Focus 4.
- `position: fixed; pointer-events: none`, about `w-72 aspect-video rounded-lg overflow-hidden`.
- Position: `useMotionValue` for x/y, updated on `mousemove`, smoothed with `useSpring({ stiffness: 300, damping: 30 })`, and offset so the image sits right of and below the cursor.
- `AnimatePresence`: scale 0.9→1 and opacity 0→1 on enter. Crossfade the image when `project` changes (key = `project.title`).

**Section state:**
- `hovered: Project | null` → `dimmed = hovered && hovered !== project`
- `selected: Project | null` → the dialog

- [ ] **Step 1:** Implement the three files.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint`. Expected: no errors.
- [ ] **Step 3:** Commit `feat: project rows with cursor-follow preview`.

---

### Task 5: Contact section and form restyle

**Files:**
- Rewrite: `components/sections/contact-section.tsx`
- Modify: `components/contact-form.tsx` (styling only; keep the logic and validation as they are)

**Interfaces:**
- Consumes: `profile.email`, `socials`, `SectionHeading`, `Reveal`
- Produces: `ContactSection()`, rooted at `<section id="contact" className="scroll-mt-24 py-16 lg:py-24 lg:min-h-[60vh]">`

**Contact section:**
- `SectionHeading index="04" title="Contact"`
- A large line: "Let's build something together." (`text-2xl lg:text-3xl`)
- `mailto` email as a `link-underline` link
- GitHub and LinkedIn as `link-underline` links in a row
- The form below them

**Form:**
- Remove the card wrapper classes from `<form>`. Use `w-full max-w-lg text-left`.
- Inputs and textarea: `rounded-none border-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-foreground`
- Keep the error message text.
- Submit button: `variant="ghost"` with `link-underline`, mono "Send message →"

- [ ] **Step 1:** Implement both files.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint`. Expected: no errors.
- [ ] **Step 3:** Commit `feat: minimalist contact section`.

---

### Task 6: Compose the page, mobile top bar, remove old UI, restyle the certificate page

**Files:**
- Rewrite: `app/page.tsx` (a server component; no `"use client"`)
- Create: `components/layout/mobile-topbar.tsx`
- Modify: `app/certificates/[slug]/page.tsx`
- Delete:
  - `components/navigation.tsx`, `components/right-container.tsx`, `components/profile-card.tsx`
  - `components/skills-card.tsx`, `components/project-card.tsx`, `components/timeline.tsx`
  - `components/ui/PixelTransition.tsx`, `components/ui/dot-pattern.tsx`, `components/ui/BlurText.tsx`, `components/ui/FadeContent.tsx`
  - `types/navigation.ts`
- Check first with a grep that nothing else imports the files being deleted.

**Interfaces:**
- Consumes: `Sidebar`, all four sections, `profile`
- Produces: `MobileTopBar()`
  - `lg:hidden fixed top-0 inset-x-0 z-40 backdrop-blur bg-background/80 border-b border-border`, showing the name and the theme toggle
  - Slides in (`y: -100%` → `0`) once `scrollY > 320`

**Page:**
```
<main className="mx-auto max-w-6xl px-6 lg:px-12 lg:grid lg:grid-cols-[380px_1fr] lg:gap-16">
  <Sidebar />
  <div className="pb-24 lg:pt-8">{About}{Projects}{Certificates}{Contact}</div>
</main>
<MobileTopBar />
```
Add `html { scroll-padding-top: 6rem }` in `globals.css`. Together with `scroll-mt-24` on the sections, this covers Review Focus 1.

**Certificate page:**
- Same `max-w-3xl` container and mono labels.
- Replace the breadcrumb with a `← Back` link to `/#certificates`.
- Remove card wrappers, keeping the content order.
- Show skills as `·`-separated mono text.

- [ ] **Step 1:** Implement the changes, then run `grep -rn "navigation\|right-container\|profile-card\|skills-card\|project-card\|PixelTransition\|dot-pattern\|BlurText\|FadeContent\|types/navigation" app components hooks data lib`. Expected: no matches.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm run lint && npm run build`. Expected: all pass, and the build lists `/` and the `/certificates/[slug]` routes.
- [ ] **Step 3:** Commit `feat: compose split-screen page and remove legacy UI`.

---

### Task 7: Browser verification

- [ ] **Step 1:** Run `npm run dev`. In the browser at 1440×900, check:
  - the intro animation plays
  - the nav line follows scroll through all four sections, and Contact becomes active at the very bottom
  - clicking a nav item smooth-scrolls
  - hovering a project shows the following preview and dims the other rows
  - clicking a row opens the dialog
  - certificate row → detail page → Back lands on `#certificates`
- [ ] **Step 2:** At 390×844, check: single column, the top bar appears after the header scrolls away, no horizontal scroll, and tapping a project opens the dialog with no stray preview.
- [ ] **Step 3:** Toggle the light theme and check text legibility. Emulate `prefers-reduced-motion: reduce` and confirm all content is visible.
- [ ] **Step 4:** Fix anything found, re-run `npm run build`, and commit `fix: ...` if anything changed.
