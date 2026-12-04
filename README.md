# Kiswah Tours & Travels: travel booking platform

Next.js 15 (App Router), React 19, TypeScript, Tailwind v4, Prisma + PostgreSQL, Zod.

## Run locally
```bash
npm install
npm run db:start     # embedded PostgreSQL on :5433 (keep running), or point DATABASE_URL at your own Postgres
npm run db:push      # create tables
npm run db:seed      # destinations
npm run admin:create -- you@example.com "Your Name" "a-long-password-123"
npm run dev          # http://localhost:3000
```
Copy `.env.example` to `.env` and fill it in. Generate `AUTH_SECRET` with `openssl rand -hex 32`.

## Demo mode
With `DEMO_MODE=true` and no provider configured, searches return clearly labelled sample content. Sample items cannot be booked; they lead to a quote request handled by your team. Set `DEMO_MODE=false` in production.

## Going live
See `docs/API.md` to connect suppliers and Stripe. Before launch: add real keys, SMTP, review `/privacy` and `/terms` with a lawyer (they are drafts), use HTTPS, and run behind a shared rate limiter (the built-in one is per-process).

## Scripts
`dev`, `build`, `start`, `typecheck`, `db:start`, `db:push`, `db:seed`, `admin:create`.
