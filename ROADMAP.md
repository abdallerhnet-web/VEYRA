# VEYRA roadmap

**Everything below is planned. None of it is built, and none of it appears in the app.**
This file is the only change made for this roadmap. The hackathon MVP is unchanged.

Vision: VEYRA becomes a social trading platform where people discover tokens, understand risks, learn from communities, and build a reputation based on real performance and contribution.

Rules for all phases:
- Do not break the existing app, database or integrations. Reuse CoinGecko and Jupiter where practical.
- Before building each phase, inspect the current code and database, then propose the design.
- No fake UI. Nothing is shown to users until it works.
- Nothing trades for the user. Every swap is approved in the user's own wallet.

Estimate for a first release of all four phases: about 2 to 3 weeks, depending on API access, the existing architecture and testing. Allow more if data providers cause complications.

## Phase 1: AI Security Guard

Before a Jupiter swap, investigate the token and the proposed transaction and explain the risks.

Evidence to check:
- Token mint and identity
- Mint and freeze authorities
- Holder concentration and suspicious wallet distribution
- Liquidity and liquidity risks
- Market cap, volume and price movement
- Jupiter quote: price impact, route and fees
- Transaction simulation result

Behaviour:
- Warn clearly about critical risks. Do not automatically block every risky token. The user decides.
- A failed transaction simulation must prevent signing.
- Deterministic checks and data retrieval come first. The AI only explains the evidence.

Reusable today: the risk checks in `lib/token.ts` and the quote details already shown in `components/SwapPanel.tsx`.

## Phase 2: Token charts and dedicated token pages

- One reusable token page for every token, linked from every mention in rooms and ideas
- Name, symbol, logo, price, 24h change, market cap, liquidity and volume
- Interactive price chart with 1H, 4H, 1D, 1W and 1M, where the provider supports them
- Buy and sell through Jupiter
- Research chart and data providers (for example DexScreener or Birdeye) before choosing one. Keep CoinGecko where it fits.

Reusable today: `app/tokens/[mint]/page.tsx` is already the base of this page.

## Phase 3: Community reputation engine

Each community gets a visible score, tier and breakdown.

- Proposed weighting, to be tested before it is final: 60% trading performance, 40% community quality
- Trading performance: verified ideas and outcomes, win/loss record, average return, consistency, meaningful sample size
- Community quality: discussion usefulness, genuine participation, helpful research, member retention, constructive engagement
- Proposed tiers: Bronze, Silver, Gold, Platinum, Diamond

Integrity requirements:
- Timestamp ideas before outcomes are known
- Record losses as well as wins, and prevent deleting losing ideas
- Do not count unverified performance claims
- Account for fees and realistic execution where possible
- Discourage fake engagement, bots and manipulation
- Show sample size and verification status
- A high score never implies guaranteed future profit

Known prerequisites found in the current code (not changed yet):
- Authors and room owners can currently delete ideas. That has to change before any performance is scored, or losses could be hidden.
- Ideas store a mint, outlook and reasoning, but not the price at posting time. That price must be recorded server side.
- There is no link between an idea and a real trade, so "verified" needs a design.

## Phase 4: AI Trading Assistant

- Chat interface that explains tokens, risks, market moves and shared trade ideas
- Explains why a token or trade received its risk assessment
- Context-aware of the token or community being viewed
- A bounded agent with defined tools, including the Phase 1 investigation tools. Not an unrestricted trading bot.
- Uses real data only. It never invents statistics, never calls a token safe without evidence, and never presents predictions as guaranteed.

## Notes

- The free CoinGecko Analyst access from the hackathon ends on 31 December 2026. Plan data costs before building these phases.
