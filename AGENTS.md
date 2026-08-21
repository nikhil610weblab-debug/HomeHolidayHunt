# Agent notes

- Package manager: npm. Node 20+.
- DB: SQLite via Prisma's `better-sqlite3` driver adapter — no external DB needed.
- Run `npm run db:generate` after any `prisma/schema.prisma` change (client outputs to `app/generated/prisma`, gitignored).
- Theme tokens live in `app/globals.css` under `@theme` — reuse `bg-panel`, `text-muted`, `holiday-gradient`, etc. rather than hardcoding hex values.
- Icons are hand-rolled SVGs in `lib/icons.tsx` (no icon package dependency) — add new ones there.
- The 4-tab app experience (`/h`) is a single client component tree with local tab state (`app/h/page.tsx`); it is intentionally not split into routes so the tab switch stays instant, matching the reference design.
