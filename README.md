# VEYRA

Discover together. Learn together. Trade independently.

Community trading rooms on Solana. Next.js, TypeScript, Tailwind CSS, Supabase.

## Status

| Scope | State |
|---|---|
| Accounts, usernames, public/private rooms, invite links, search | Live |
| Token search and research cards (CoinGecko) | Built, needs `COINGECKO_API_KEY` |
| Trade ideas and comments | Built, needs migration `0002_ideas.sql` |
| Wallet connect and swaps (Jupiter) | Built, needs `JUPITER_API_KEY`. Not yet tested with a real swap |
| Profile images | Not built |

Planned next, not yet built: see [ROADMAP.md](ROADMAP.md).

## How CoinGecko API is used

Server side only, on Solana onchain endpoints:

- `/onchain/search/pools`: token search
- `/onchain/networks/solana/tokens/{address}?include=top_pools`: price, market cap, FDV, volume, liquidity, decimals, 24h change
- `/onchain/networks/solana/tokens/{address}/info`: holders, mint and freeze authority, honeypot flag (drives the risk checks)
- `/onchain/networks/solana/tokens/multi/{addresses}`: live data on idea cards

Ideas store only the mint address, outlook and reasoning, so names and prices cannot be faked by a user. Missing values show as "Not available".

## How Solana is used

Members connect a Wallet Standard or Mobile Wallet Adapter wallet, get a quote from Jupiter Swap API v2 (`/order`), sign in their own wallet, and the signed transaction is submitted through `/execute`. The Jupiter key stays on the server and VEYRA never holds private keys.

## Setup

1. Create a project at supabase.com.
2. SQL Editor: run `supabase/migrations/0001_stage1.sql`, then `0002_ideas.sql`, then `0003_signup_username.sql`, once each.
3. Authentication > URL Configuration: set **Site URL** to your app URL and add `<app URL>/auth/confirm**` under **Redirect URLs** (do this for localhost and production).
4. Copy the project URL and publishable key from Project Settings > API Keys.

### Environment variables

| Variable | Needed | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Now | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Now | Publishable key. Never use the secret/service-role key |
| `NEXT_PUBLIC_SITE_URL` | Now | App URL, no trailing slash |
| `COINGECKO_API_KEY` | Market data | Server only. Analyst/paid or Demo key |
| `JUPITER_API_KEY` | Swaps | Server only |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Optional | Public; restrict by domain |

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
3. Add the variables, then deploy.
4. Set `NEXT_PUBLIC_SITE_URL` to the Vercel URL, redeploy, and add that URL in Supabase (step 3 above).
5. After the first successful `npm install`, commit `package-lock.json`.

Next.js has a security release scheduled for 15 December 2026. Upgrade to the patched 16.5.x once it is out.

## Before a public launch

- Supabase's built-in email sender is heavily rate limited; configure your own SMTP.
- There is no moderation, reporting or rate limiting on room creation yet.
- Room images are in a public bucket: anyone holding an image URL can view it, including images of private rooms.
- The 18+ checkbox is self-declared and only enforced by the app's sign-up form.
