# VEYRA

**Discover together. Learn together. Trade independently.**

Community trading rooms on Solana. Members research tokens together with live CoinGecko data, share trade ideas, discuss them, and then each person makes and approves their own swap.

**Live app:** https://veyra-jet-rho.vercel.app  ·  **License:** MIT  ·  Built for the CoinGecko × Superteam "Long Tail" hackathon (Trading and Financial Markets with CoinGecko Data).

## The problem

Token research usually happens alone or in scattered group chats. Ideas lose their data and context, copycat tickers fool people, and the reasons behind a trade are never kept.

## What VEYRA does

- **Rooms.** Public rooms anyone can join. Private rooms that open only through an invite link the owner can reset.
- **Token research.** Search any Solana token and see price, market cap, liquidity, volume and 24h change from CoinGecko. Plain risk flags cover active mint or freeze authority, thin liquidity, concentrated holders and new pools. No warning never means safe.
- **Trade ideas and discussion.** Share a token as a bullish or bearish idea with your reasons. Every idea stores the token's mint address, so a copycat name or ticker cannot pass for the real one.
- **Swaps through Jupiter.** Connect your own wallet, review the quote (price impact, fee, slippage, minimum received) and approve in your wallet. VEYRA never holds keys, never trades for you and charges no fee.
- **Mobile first.** Designed for phones, and it opens inside wallet app browsers.

## Status

| Scope | State |
|---|---|
| Accounts, public/private rooms, invite links, room search | Live |
| Sign-up with username, 18+ and terms checkbox | Built. Needs migration `0003_signup_username.sql` |
| Token search and research cards (CoinGecko) | Live |
| Trade ideas and comments | Live |
| Verified calls: price recorded at publication, no edits or deletes, public call record at `/u/<username>` | Built. Needs migration `0004_verified_calls.sql` and `PRICE_ATTESTATION_SECRET` |
| Same-ticker identity check on token pages | Built |
| Methodology page (`/methodology`) | Built |
| Wallet connect and swaps (Jupiter) | Live. One real mainnet swap through Phantom has been completed. Swap status is verified on-chain after execution, and that check is newer and less tested |
| Profile pictures, notifications, moderation | Not built |

Not built yet: paper trading, token charts and historical prices, trending tokens, fixed-horizon settlement of calls (targets and stop-losses), reputation scores and tiers, following traders, leaderboards, wallet holdings, AI analysis. The wording "AI" is not used anywhere in the app because no AI analysis exists. Everything in [ROADMAP.md](ROADMAP.md) is planned.

## Verified calls

The central idea: trading performance should be verified, not merely claimed.

- Publishing a call records the token's mint, outlook and reasoning, plus the CoinGecko onchain price and liquidity at that moment.
- The price is fetched by the server and signed with a secret key. The database accepts a call only if the signature is valid and the price is under 5 minutes old. Browsers cannot write calls directly.
- Calls cannot be edited or deleted by anyone. The same call cannot be published twice within 24 hours.
- Each trader's public page (`/u/<username>`) shows their public calls with entry price, latest price, gross return and return after assumed costs (0.30% fee per side and constant-product slippage on a $1,000 position), with the sample size.
- Returns are mark-to-market, not settled outcomes. There are no targets, stop-losses or fixed horizons yet, and no historical price series.
- What this does not prove: the operator holds the signing key, CoinGecko's price is taken as given, and calls are not linked to wallet trades.

Full details: [/methodology](https://veyra-jet-rho.vercel.app/methodology) (source in `app/methodology/page.tsx`).

## Screenshots

Screenshots are not included yet. See the live app above.

## How CoinGecko API is used

Server side only, on Solana onchain endpoints:

- `/onchain/search/pools`: token search
- `/onchain/networks/solana/tokens/{address}?include=top_pools`: price, market cap, FDV, volume, liquidity, decimals, 24h change
- `/onchain/networks/solana/tokens/{address}/info`: holders, mint and freeze authority, honeypot flag (drives the risk checks)
- `/onchain/networks/solana/tokens/multi/{addresses}`: live data on idea cards

Responses are cached for 30 seconds. Ideas store only the mint address, outlook and reasoning, so names and prices cannot be faked by a user. Missing values show as "Not available", never zero. Every page credits "Data provided by CoinGecko".

## How Solana and Jupiter are used

Members connect a Wallet Standard or Mobile Wallet Adapter wallet. The app asks Jupiter Swap API v2 for a quote (`/order`), the member signs in their own wallet, and the signed transaction is submitted through `/execute`. The app then checks the signature on-chain before reporting success or failure. The Jupiter key stays on the server, behind authenticated, validated API routes. Amounts are converted to base units exactly, with no floating-point rounding.

## Architecture

- **Next.js 16** (App Router, server actions) and React 19, TypeScript, Tailwind CSS v4.
- **Supabase** for auth, Postgres and storage, using the publishable key only. Row-level security protects every table, and the join, invite and member-count logic runs in security-definer functions.
- **Vercel** auto-deploys from `main`.

```
app/            pages, server actions, swap API routes
components/     UI (rooms, ideas, swap panel, token bits)
lib/            CoinGecko client, Jupiter proxy, validation, amount maths
supabase/       migrations 0001-0003 and permission tests
tests/          unit tests for validation and market parsing
```

## Tests

- 16 unit tests (`npm test`): validation, market-data parsing, call-return maths and the price signature.
- 54 database checks against a local PostgreSQL with a Supabase stand-in (`bash supabase/tests/run.sh`). They cover who can read and write rooms, members, invites, calls, comments and storage, including forged or stale prices, duplicate calls and attempts to edit or delete a call.
- Swap flow tested manually with a real wallet on mainnet.

## Safety rules

- Every swap needs the user's own approval in their own wallet. No automated trading.
- No private keys or seed phrases are ever requested or stored.
- No fabricated market data, wallets or transactions anywhere in the app.
- Adults only (18+, self-declared). Not financial advice. Crypto is risky and you can lose money.

## Setup

1. Create a project at supabase.com.
2. SQL Editor: run `supabase/migrations/0001_stage1.sql`, then `0002_ideas.sql`, then `0003_signup_username.sql`, then `0004_verified_calls.sql`, once each.
   After 0004, store a long random string (30+ characters) as the signing key, using the same value as the `PRICE_ATTESTATION_SECRET` environment variable:
   `insert into public.attestation_keys (id, secret) values (1, 'YOUR-LONG-RANDOM-STRING') on conflict (id) do update set secret = excluded.secret;`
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
| `PRICE_ATTESTATION_SECRET` | Publishing calls | Server only. Must equal the secret stored in `attestation_keys` |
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
