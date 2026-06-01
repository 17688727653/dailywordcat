# Categories

Next.js App Router version of Candidate A: a dark editorial, classic-grid daily word category puzzle.

## Setup

1. Copy `.env.example` to `.env.local` and fill in Supabase, AI Gateway, and cron secrets.
2. Apply the database migration in `supabase/migrations/20260601000000_daily_sort_tables.sql`.
3. Run the app:

```bash
npm run dev
```

## Cron

`vercel.json` schedules `/api/cron/generate-puzzle` at `0 22 * * *`, which is 6:00 AM in Asia/Shanghai.

The cron endpoint expects:

```http
Authorization: Bearer $CRON_SECRET
```
