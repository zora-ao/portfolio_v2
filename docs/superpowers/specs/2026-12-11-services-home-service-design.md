# Services section for home service businesses — short design

## Why
The About section now speaks to home service owners (cleaners, landscapers,
plumbers, detailers): a fast site with a quote form that replies right away,
and a free preview before paying. The Services section still listed generic
offers (MVPs, Figma work for agencies), so an owner scrolling down met offers
that weren't for them. Services should continue the About pitch.

## Goals
- Two offers aimed at home service owners, in plain words about jobs and
  customers, not tech.
- A "How it works" strip that answers "what happens if I contact you?" and
  backs up the free preview.
- Custom web apps kept as one small line, not a full offer.

## Non-goals / anti-goals
- No prices (same rule as the AI page).
- No dental or other health businesses anywhere.
- No changes to the sidebar, About, stats or other sections.

## Approaches considered
- **A: Rows** — today's divider-line style with pill tags. Matches the rest
  of the page but looks sparse with only two offers.
- **B: Cards (picked by Carl)** — two offers side by side in soft muted boxes
  with ✓ checklists, three boxed steps below. Reads like a menu for an owner
  deciding; the only boxed area on the page, so it stands out.

## Content (as shown in the approved mock-up)
**Card 1 — Quote-ready website** · meta: "About 7 days · free preview"
A fast website that shows what you do, where you work and what customers say,
with a quote form that replies to every request right away, even after hours.
✓ Instant-reply quote form ✓ Built for phones ✓ Your own domain

**Card 2 — AI chat & booking assistant** · meta: "First setup free"
An assistant on your site that answers questions about your services, prices
and service area, and books jobs day or night. Anything it can't answer goes
straight to you.
✓ Answers 24/7 ✓ Bookings dashboard ✓ Hands off to you
Link: "See how it works & try the demos" → /ai-assistants

**How it works**
01 Free preview — Tell me about your business and I'll build a preview of
your new site. You don't pay anything yet.
02 Your feedback — We adjust it together until it feels right. You talk to me
directly.
03 Launch — Your site goes live in about 7 days, ready to take quote requests.

**Footer line:** "Need something custom, like a web app or dashboard? Ask me."
with the existing "Start a project" link (scrolls to Contact).

## Layout and behaviour (builder's calls, stated)
- Desktop: cards in a 2-column grid, steps in a 3-column grid. Phones: one
  column each.
- Cards use the theme's `muted` background, rounded corners; works in light
  and dark themes with the existing colour tokens (text contrast stays ≥ 4.5:1).
- Checklist ticks are decorative (`aria-hidden`); steps are an ordered list.
- Cards and steps use the existing scroll reveal (`InView`); heading keeps the
  wipe.
- Data stays in `data/profile.tsx` (`services`, plus new `serviceSteps`).
