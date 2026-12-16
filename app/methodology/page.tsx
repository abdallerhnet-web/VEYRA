import { ASSUMED_POSITION_USD, FEE_PER_SIDE, MIN_SAMPLE } from "@/lib/calls";

export const metadata = { title: "Methodology" };

const H = "text-xl font-medium";

export default function Methodology() {
  return (
    <article className="space-y-8 pb-8">
      <header className="space-y-3">
        <h1 className="text-4xl leading-[1.08] font-light tracking-tight">How VEYRA verifies calls</h1>
        <p className="text-muted">Trading performance should be verified, not merely claimed. This page says exactly what VEYRA records, what it calculates, and what it cannot prove.</p>
      </header>

      <section className="space-y-2">
        <h2 className={H}>What is recorded when you publish a call</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>The token&apos;s mint address, your outlook (bullish or bearish) and your reasoning, exactly as written.</li>
          <li>The CoinGecko onchain price and pool liquidity at the moment of publication, with the time CoinGecko served them.</li>
          <li>A fingerprint (SHA-256) of the room, mint, outlook and text.</li>
          <li>Calls cannot be edited or deleted, by you or by a room owner. A correction is a new call or a comment.</li>
          <li>The same call (same room, token and outlook) cannot be published twice within 24 hours.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className={H}>How the entry price is protected</h2>
        <p className="text-muted">
          Your browser never supplies the price. The VEYRA server fetches it from CoinGecko, signs it with a secret key, and the database only accepts a call whose signature is valid and whose price is under 5 minutes old. Direct writes to the calls table are blocked.
        </p>
        <p className="text-muted">
          What this does not prove: you must trust that VEYRA&apos;s operator holds the key honestly and that CoinGecko&apos;s price was accurate. Calls are not linked to a wallet trade, so they say nothing about what anyone actually bought or sold.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className={H}>How returns are calculated</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>Bullish: latest price ÷ entry price − 1.</li>
          <li>Bearish: 1 − latest price ÷ entry price, the equivalent of a short position.</li>
          <li>These are mark-to-market returns up to now. They are not settled outcomes. Calls have no target, stop-loss or fixed end date yet, so nothing is &quot;won&quot; or &quot;lost&quot; at a set time.</li>
          <li>After assumed costs: gross return minus a {(FEE_PER_SIDE * 100).toFixed(2)}% fee on each side, minus estimated slippage at entry and now.</li>
          <li>Slippage assumes a ${ASSUMED_POSITION_USD.toLocaleString("en-US")} position against the pool: size ÷ (half the pool liquidity + size). Liquidity at entry is the recorded value, and liquidity now is the latest CoinGecko value. If either is unknown, no after-costs number is shown.</li>
          <li>Averages and hit rates are only shown with their sample size. Under {MIN_SAMPLE} priced calls is too few to say anything about skill.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className={H}>Known limits</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>Prices are the latest CoinGecko value, cached up to 30 seconds. There are no historical price series yet, so price gaps and path-dependent outcomes (a target hit and reversed) cannot be assessed.</li>
          <li>Calls published before this system existed have no price record and are excluded from all numbers.</li>
          <li>Only public rooms count towards a public call record.</li>
          <li>There are no reputation scores or tiers yet. None is shown until its calculation is documented here and tested.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className={H}>Risk checks and identity checks</h2>
        <p className="text-muted">
          Token pages show CoinGecko fields (price, market cap, liquidity, volume, holders, mint and freeze authority, honeypot flag) with their source and time. The warnings built from them are VEYRA&apos;s own rules, not CoinGecko ratings. The same-ticker check lists other Solana tokens from CoinGecko search that share a ticker, so you can compare mint addresses. It is not exhaustive. No warning never means a token is safe.
        </p>
      </section>

      <p className="text-xs text-muted">Not financial advice. Crypto is risky and you can lose money. Market data by <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>.</p>
    </article>
  );
}
