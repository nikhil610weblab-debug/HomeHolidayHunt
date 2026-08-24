# Home Holiday Hunt

Discover beautifully decorated holiday homes, plan a driving tour, nominate homes you love,
and sign in to save your progress — a Next.js 16 / React 19 / Prisma 7 app.

## Stack
- Next.js 16 (App Router) + React 19
- Tailwind CSS 4 (theme tokens in `app/globals.css`)
- Prisma 7 + `@prisma/adapter-better-sqlite3` (local SQLite, zero external services)
- `qrcode` for printable yard-sign QR codes

## Getting started
```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Visit `/` for the marketing landing page and `/h` for the in-app experience
(Near Me / My Tour / Nominate / Log In).

## Project structure
```
app/
  api/            REST route handlers (homes, nominations, messages, my-homes, sponsors, alerts, geocode)
  generated/      Prisma client output (generated, gitignored)
  h/              The core app shell: Near Me, My Tour, Nominate, Log In tabs
  yard-sign/[slug] Printable QR yard sign per home
  components/     Shared landing-page building blocks
  globals.css     Design tokens + Tailwind 4 theme
lib/              Prisma client singleton, icon set, demo map data
prisma/           schema.prisma + seed.ts
design-reference/ Notes on the source design this build matches
```
