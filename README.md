# Carl Jasper Ramos · Portfolio

Personal portfolio: a black and white split-screen layout with a sticky sidebar and scrolling sections for About, Projects, Certificates, and Contact.

Live at [just-carl.vercel.app](https://just-carl.vercel.app).

## Features

- Top songs with 30-second previews, pulled from the iTunes Lookup API and refreshed daily
- Connect Four against a minimax bot with Easy, Normal, and Hard levels
- December snowfall in dark mode, with a toggle
- Contact form that sends email through Resend
- Light and dark themes, and reduced-motion support throughout

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, zod.

## Running locally

Requires Node 24.

```bash
npm install
npm run dev
```

The contact form needs a Resend key in `.env.local`:

```bash
RESEND_API_KEY=your_key
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | Lint with ESLint |
| `npm test` | Run the unit tests (music, snow, and Connect Four logic) |
