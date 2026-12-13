# VEYRA

Discover together. Learn together. Trade independently.

Community trading rooms on Solana. Next.js, TypeScript, Tailwind CSS, Supabase.

## Status

| Stage | Scope | State |
|---|---|---|
| 1 | Accounts, usernames, public/private rooms, invite links, join/leave, search | Written. Database permissions tested; Next.js build **not yet run** |
| 2 | Trade ideas, comments, profile images | Not built |
| 3 | CoinGecko research cards and token search | Not built |
| 4 | Solana wallet and Jupiter swaps | Not built |

No market data, wallet or swap features exist yet.

## Setup

1. Create a project at supabase.com.
2. SQL Editor: paste and run `supabase/migrations/0001_stage1.sql` once.
3. Authentication > URL Configuration: set **Site URL** to your app URL and add `<app URL>/auth/confirm**` under **Redirect URLs** (do this for localhost and production).
4. Copy the project URL and publishable key from Project Settings > API Keys.

### Environment variables

| Variable | Needed | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Now | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Now | Publishable key. Never use the secret/service-role key |
| `NEXT_PUBLIC_SITE_URL` | Now | App URL, no trailing slash |
| `COINGECKO_API_KEY` | Stage 3 | Server only |
| `JUPITER_API_KEY` | Stage 4 | Server only |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Stage 4 | Public; restrict by domain |

## Run locally

Node 20.9 or newer.

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run build`.
Database permission tests (needs local PostgreSQL, non-root user): `bash supabase/tests/run.sh`.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: Add New > Project > import the repository.
3. Add the three "Now" variables, then deploy.
4. Set `NEXT_PUBLIC_SITE_URL` to the Vercel URL, redeploy, and add that URL in Supabase (step 3 above).
5. After the first successful `npm install`, commit `package-lock.json`.

Next.js has a security release scheduled for 15 December 2026. Upgrade to the patched 16.5.x once it is out.

## Before a public launch

- Supabase's built-in email sender is heavily rate limited; configure your own SMTP.
- There is no moderation, reporting or rate limiting on room creation yet.
- Room images are in a public bucket: anyone holding an image URL can view it, including images of private rooms.
- The 18+ checkbox is self-declared and only enforced by the app's sign-up form.
