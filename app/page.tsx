import Link from "next/link";
import { redirect } from "next/navigation";
import { Change, Source, TokenIcon } from "@/components/TokenBits";
import { getTokens } from "@/lib/coingecko";
import { isConfigured } from "@/lib/env";
import { getUserId } from "@/lib/supabase/server";
import { usd } from "@/lib/token";

const SAMPLE_MINT = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"; // Bonk, shown only as a live example

const STEPS = [
  ["Create an account", "Sign up with email. No wallet needed to browse, join rooms or discuss."],
  ["Join or start a room", "Find a public room, open a private one from an invite link, or create your own."],
  ["Research and share", "Look up any Solana token, check the live data and warnings, then post it as a bullish or bearish idea."],
  ["Trade on your own terms", "Connect your wallet, choose your amount and approve each swap yourself."],
];

const FEATURES = [
  ["Token research", "Price, market cap, volume, liquidity, holders and 24h change from CoinGecko. Missing data says “Not available”, never zero."],
  ["Plain risk warnings", "Flags for active mint or freeze authority, thin liquidity, concentrated holders and brand-new pools. No warning never means safe."],
  ["Community rooms", "Public rooms anyone can join, and private rooms that open only through an invite link you can reset."],
  ["Trade ideas and discussion", "Every idea stores the token’s mint address, so a copycat name or ticker can’t pass for the real thing."],
  ["Swaps through Jupiter", "Quotes show price impact, fees and minimum received before you sign. VEYRA never holds your keys."],
  ["Built for phones", "Designed mobile first, and it opens inside your wallet app’s browser."],
];

const AUDIENCE = [
  ["Traders", "Keep your research and the reasons behind a trade in one place, and learn from people who explain theirs."],
  ["Creators and educators", "Run a room for your community and share ideas with the data attached, instead of a screenshot."],
  ["Communities", "Give your group a shared space to discover tokens together without handing anyone control of your wallet."],
];

const ROADMAP = [
  ["Live now", "up", ["Accounts and profiles", "Public and private rooms with invite links", "CoinGecko token search and research cards", "Trade ideas and comments", "Wallet connect and Jupiter swaps"]],
  ["Next", "accent", ["Profile pictures", "Notifications for replies", "Moderation and reporting tools"]],
  ["Not planned", "muted", ["Copy trading", "Automated trading", "Anything that trades for you"]],
] as const;

const FAQ = [
  ["Is VEYRA free?", "Yes. VEYRA charges no fee. You still pay Solana network fees and any swap fee shown in your quote."],
  ["Do I need a wallet to sign up?", "No. You sign up with email and password. You only need a wallet to swap."],
  ["Does VEYRA trade for me?", "Never. Every swap needs your own approval in your own wallet, and VEYRA never sees or stores your private keys."],
  ["Which blockchain does it use?", "Solana. Swaps are routed through Jupiter."],
  ["Are private rooms really private?", "Only members and people with the invite link can see a private room and its ideas. Room pictures are stored publicly, so don’t upload anything sensitive."],
  ["Where does the market data come from?", "CoinGecko. Each page shows the source and when it was last updated."],
  ["Is this financial advice?", "No. Ideas are opinions from community members. Crypto is risky and you can lose money. VEYRA is for adults aged 18 and over."],
];

export default async function Landing() {
  if (!isConfigured) return null;
  if (await getUserId()) redirect("/discover");
  const sample = (await getTokens([SAMPLE_MINT])).get(SAMPLE_MINT);

  return (
    <div className="space-y-20 pb-6">
      <section className="space-y-6 pt-6">
        <h1 className="text-5xl leading-[1.02] font-semibold sm:text-6xl">
          Discover together.<br />Learn together.<br /><span className="text-muted">Trade independently.</span>
        </h1>
        <p className="max-w-md text-lg text-muted">
          Trading rooms for Solana communities. Research tokens as a group with live data, then make your own call.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login?mode=signup" className="btn-primary">Create account</Link>
          <Link href="/login" className="btn-ghost">Sign in</Link>
        </div>
        <Link href="/discover" className="inline-block text-sm text-accent">Browse public rooms without an account</Link>

        {sample && (
          <div className="card max-w-sm space-y-2">
            <p className="text-xs text-muted">Live example from a token page</p>
            <div className="flex items-center gap-3">
              <TokenIcon symbol={sample.symbol} src={sample.image} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{sample.symbol} · {sample.name}</p>
                <p className="num text-sm text-muted">Market cap {usd(sample.marketCapUsd)}</p>
              </div>
              <div className="num text-right">
                <p className="font-medium">{usd(sample.priceUsd)}</p>
                <p className="text-sm"><Change value={sample.change24h} /></p>
              </div>
            </div>
            <Source />
          </div>
        )}
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">How it works</h2>
        <ol className="space-y-6">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="num grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface font-semibold">{i + 1}</span>
              <div className="space-y-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="max-w-lg text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">What you get</h2>
        <div className="divide-y divide-line border-y border-line">
          {FEATURES.map(([title, text]) => (
            <div key={title} className="space-y-1 py-5">
              <h3 className="font-semibold">{title}</h3>
              <p className="max-w-lg text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">Who it’s for</h2>
        <div className="space-y-3">
          {AUDIENCE.map(([title, text]) => (
            <div key={title} className="card space-y-1">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">Where VEYRA is today</h2>
        <div className="space-y-5">
          {ROADMAP.map(([label, tone, items]) => (
            <div key={label} className={`space-y-2 border-l-[3px] pl-4 ${tone === "up" ? "border-l-up" : tone === "accent" ? "border-l-accent" : "border-l-line"}`}>
              <h3 className="font-semibold">{label}</h3>
              <ul className="space-y-1 text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl font-semibold">Questions</h2>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <span aria-hidden className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 max-w-lg text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="card space-y-4 py-8">
        <h2 className="text-3xl font-semibold">Start with a room</h2>
        <p className="max-w-md text-muted">Create an account, join a room and share your first idea in a few minutes.</p>
        <Link href="/login?mode=signup" className="btn-primary">Create account</Link>
      </section>

      <p className="text-xs text-muted">
        For adults aged 18+. Not financial advice. Crypto is risky and you can lose money. Market data by{" "}
        <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>, swaps by Jupiter.
      </p>
    </div>
  );
}
