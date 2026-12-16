# VEYRA roadmap

> **Everything here is planned unless the README status table says it is live.** The current hackathon app is unchanged by this document.

## Master product roadmap 2026–2027

Vision: Discover together. Decide together. Trade with evidence.

The roadmap is organized by quarter, with realistic development priorities. Q4 2026 is intentionally small because little time remains in the year.

All features below are planned unless already implemented in the current application.

Q4 2026 — MVP COMPLETION & FOUNDATION

Objective: Stabilize VEYRA and prepare for its next development phase.

1. Complete and stabilize the current VEYRA MVP.
2. Fix remaining bugs and verify existing CoinGecko and Jupiter integrations.
3. Improve token research presentation and basic token information.
4. Finalize public community rooms, trade ideas and discussions.
5. Prepare the technical foundation for future wallet verification.
6. Document the post-hackathon architecture and development requirements.

Deliverable: A stable, working VEYRA MVP with a clear development foundation.

Do not attempt to build the advanced roadmap features in the remaining days of Q4.

Q1 2027 — INTELLIGENCE, TRANSPARENCY & BEGINNER EXPERIENCE

Objective: Make VEYRA a trusted place to discover tokens, investigate risks and learn trading.

1. Token Intelligence & Market Snapshot

- Dedicated token pages.
- Live token charts.
- Price, market cap, liquidity and volume.
- Pool age and holder concentration.
- Developer holdings.
- Why It Moved explanations.
- Token links throughout community rooms.

2. AI Security Guard

- AI token investigations.
- Holder concentration analysis.
- Liquidity and developer risk signals.
- Pre-swap security checks.
- Jupiter quote and price-impact analysis.
- Transaction simulation.
- Evidence-based risk explanations.

3. Public Wallet Verification

- Public wallet profiles.
- Wallet ownership verification through signatures.
- Verified trader profiles.
- On-chain trading history.
- Developer wallet identification.
- Links to blockchain explorers.
- Clear distinction between verified and unverified wallets.

All verified traders, developers and community trade proposers must disclose the relevant public trading wallets. Never request private keys or seed phrases.

4. Practice Trading

- $10,000 virtual starting balance.
- Real Solana market prices.
- Simulated buys and sells.
- Virtual portfolio.
- Profit and loss tracking.
- Trading history.
- Beginner-friendly trading education.
- Practice leaderboard.

Clearly distinguish simulated trading from real trading.

Q1 deliverable: Users can investigate tokens, verify relevant wallets and practise trading real market movements without risking money.

Q2 2027 — COMMUNITY-POWERED TRADING

Objective: Turn VEYRA communities into transparent decision-making environments.

1. Community Token Voting

- Token nominations.
- Community voting rounds.
- Live vote counts.
- Voting deadlines.
- One verified member, one vote.
- Minimum voting quorum.
- AI research on nominated tokens.
- Transparent voting results.

The token with the highest valid vote count wins.

2. Shared Community Buy Pool

- Voluntary member contributions.
- Transparent pool balances.
- Secure on-chain escrow.
- Winning token purchases through Jupiter.
- Contributor ownership and allocation.
- Refunds for unsuccessful rounds.
- Transaction history.
- Shared community portfolio.
- Portfolio value and profit/loss tracking.

Voting power must not automatically increase with money contributed.

Before real funds are accepted, establish secure escrow, refund mechanisms, ownership rules and appropriate legal and security reviews.

3. Developer Sell Alerts

- Verified developer wallet monitoring.
- Detection of qualifying sell transactions.
- Telegram and in-app alerts.
- Historical wallet activity.
- Protection against false sell detections.

4. Advanced Practice Trading

- Stop-loss and take-profit.
- Limit orders.
- DCA simulations.
- Simulated copy-trading.
- Community practice competitions.
- Advanced portfolio analytics.

Q2 deliverable: Communities can nominate tokens, vote, practise collective decisions and participate in transparent pooled purchasing.

Q3 2027 — AUTOMATION, REPUTATION & AI ECOSYSTEM

Objective: Introduce advanced automation and build accountability across VEYRA.

1. Developer Auto-Sell

- Optional automatic selling when a tracked developer wallet sells.
- User-defined sell percentages.
- Minimum developer sell thresholds.
- Maximum slippage controls.
- Minimum liquidity requirements.
- Secure transaction delegation.
- Revocable authorization.
- Transaction simulation.
- Execution history and notifications.

Auto-sell must be opt-in. Users must never surrender their private keys.

2. VEYRA Community Reputation Engine

Evaluate communities using both trading performance and community quality.

Proposed weighting:

- 60% trading performance.
- 40% community quality.

Trading performance:

- Verified winning and losing trade ideas.
- Average returns.
- Consistency.
- Performance over time.

Community quality:

- Quality of discussions.
- Useful research.
- Genuine participation.
- Member retention.
- Educational contributions.

Reputation tiers:

- Bronze.
- Silver.
- Gold.
- Platinum.
- Diamond.

Display transparent score breakdowns and verified performance records.

Never delete losses or reward fabricated performance.

3. AI Trading Assistant

- Conversational AI interface.
- Token comparisons.
- Market research.
- Wallet activity explanations.
- Trade idea analysis.
- Community research.
- Practice trading performance explanations.
- Context-aware assistance.

The AI should retrieve evidence using defined tools and explain its findings. It must not promise profits or execute autonomous trades.

4. Community Practice Ecosystem

- Virtual group portfolios.
- Weekly competitions.
- Community trading challenges.
- Practice leaderboards.
- Historical community performance.
- Educational progression for beginners.

Q3 deliverable: VEYRA becomes a more intelligent, automated and reputation-driven social trading ecosystem.

---

PRODUCT-WIDE RULES

1. Transparency: Relevant verified traders and developers disclose public wallets.
2. Security: Never collect private keys or seed phrases.
3. User control: Real-money transactions require explicit authorization.
4. Evidence: AI analysis and reputation scores must be grounded in data.
5. Fairness: Voting and reputation must resist manipulation.
6. Education: Beginners can practise before risking real funds.
7. Accountability: Record losses as well as wins.
8. Accuracy: Never present planned features as completed features.

IMPLEMENTATION APPROACH

Before starting each quarter:

- Audit the existing codebase.
- Check existing database tables and integrations.
- Identify technical dependencies.
- Estimate the work.
- Define acceptance criteria.
- Review security and legal requirements.
- Build and test incrementally.

The quarterly targets are planning goals, not guaranteed launch dates. Security-sensitive features may require additional time.

THE LONG-TERM VISION

VEYRA becomes a social trading ecosystem where people discover tokens, investigate opportunities, learn with virtual funds, vote together, contribute voluntarily, trade transparently and build reputation through verifiable performance.

VEYRA — Discover together. Decide together. Trade with evidence.
---

## Progress against this roadmap

Updated 16 December 2026. Only items marked built exist in the code.

- **Built (Q4 foundation):** verified calls. Each call records the CoinGecko price and liquidity at publication (signed by the server, checked by the database), cannot be edited or deleted, and feeds a public call record at `/u/<username>` with documented assumptions at `/methodology`. This removes two earlier blockers for the reputation engine: calls could be deleted, and no price was stored at posting.
- **Built (Q1, partly):** a same-ticker identity check on token pages. Dedicated token pages exist; charts do not.
- **Not built:** AI Security Guard, wallet verification, practice trading, voting, buy pool, developer sell alerts, auto-sell, reputation scores and tiers, AI assistant.

## Known prerequisites still open

- Calls are not linked to wallet trades, so "verified" means a recorded price at publication, not a verified trade.
- Calls have no target, stop-loss or fixed horizon, and there is no historical price series. Fixed-horizon settlement needs price history first.
- Wallets are not linked to profiles. Signature-based verification (Q1) needs a new table.
- No moderation: published calls cannot be removed, so a hide-but-keep-the-record mechanism is needed.
- The free CoinGecko Analyst access from the hackathon ends on 31 December 2026. Plan data costs before Q1.
