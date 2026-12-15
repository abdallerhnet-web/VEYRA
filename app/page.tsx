import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { Logo } from "@/components/Logo";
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
  ["Not live", "muted", ["Anything that trades for you. Every swap is approved in your own wallet."]],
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

const FACTS = [
  "No wallet needed to browse, join or discuss",
  "Every swap is approved in your own wallet",
  "Live token data from CoinGecko",
  "Swaps routed through Jupiter",
];

const FLOW = [
  ["Your room", "the community shares research"],
  ["Token card", "live data and risk flags"],
  ["Trade idea", "bullish or bearish, with reasons"],
  ["Your wallet", "you review and approve"],
];

function Band({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`relative left-1/2 w-screen -translate-x-1/2 scroll-mt-4 px-4 ${className}`}>
      <div className="mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

const H2 = "text-4xl leading-[1.08] font-light tracking-tight sm:text-5xl";

export default async function Landing() {
  if (!isConfigured) return null;
  if (await getUserId()) redirect("/discover");
  const sample = (await getTokens([SAMPLE_MINT])).get(SAMPLE_MINT);

  return (
    <div>
      <style>{"body > header { display: none } body { overflow-x: clip }"}</style>

      <Band className="hero-bg overflow-hidden pt-4">
        <nav className="flex items-center justify-between gap-3" aria-label="Main">
          <Link href="/" aria-label="VEYRA home"><Logo /></Link>
          <div className="flex items-center gap-2">
            <Link href="/login" className="px-3 py-2.5 text-sm font-medium">Sign in</Link>
            <Link href="/login?mode=signup" className="rounded-full border border-white/40 px-4 py-2.5 text-sm font-semibold">Get started</Link>
          </div>
        </nav>
        <div className="flex flex-col items-center pt-14 text-center">
          <h1 className="fade-text text-[2.9rem] leading-[1.02] font-medium tracking-tight sm:text-7xl">
            Discover together.<br />Learn together.<br />Trade independently.
          </h1>
          <div aria-hidden className="mt-8 h-8 w-16 rounded-b-full bg-accent shadow-[0_0_40px_10px_rgb(138_180_255/0.55)]" />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/login?mode=signup" className="inline-flex min-h-12 items-center rounded-full bg-[#dbe9ff] px-7 text-sm font-bold tracking-wide text-[#0c1630]">Create account</Link>
            <Link href="/discover" className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-7 text-sm font-medium">Browse public rooms</Link>
          </div>
        </div>
        <svg aria-hidden viewBox="0 0 800 260" preserveAspectRatio="none" className="mt-6 -mb-px block h-56 w-full">
          <defs>
            <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eaf4ff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#3f7fae" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          {[[-100, 60, 0.55], [60, 190, 0.85], [190, 300, 0.45], [300, 400, 0.9], [400, 500, 0.45], [500, 610, 0.85], [610, 740, 0.55], [740, 900, 0.85]].map(([x1, x2, o]) => (
            <polygon key={x1} points={`400,0 ${x1},260 ${x2},260`} fill="url(#ray)" opacity={o} />
          ))}
        </svg>
      </Band>

      <Band className="bg-[#0c1630] pb-12">
        <div className="-mt-10 grid grid-cols-1 divide-y divide-white/20 rounded-2xl border border-white/40 bg-[#0c1630]/70 backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ["VEYRA fee", "0%", "VEYRA charges nothing. Network and swap fees are shown in your quote."],
            ["Network", "Solana", "Swaps are routed through Jupiter."],
            ["Swap approval", "You", "Every swap is reviewed and signed in your own wallet."],
          ].map(([label, value, note]) => (
            <div key={label} className="flex items-center justify-between gap-4 p-5">
              <div className="space-y-1">
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs leading-5 text-white/60">{note}</p>
              </div>
              <p className="num text-2xl font-light">{value}</p>
            </div>
          ))}
        </div>
      </Band>

      <Band className="bg-[#07090e] py-20">
        <div className="space-y-10">
          <h2 className={H2}>Research together,<br />trade on your own</h2>
          <ul className="divide-y divide-line border-y border-line">
            {FACTS.map((f) => <li key={f} className="py-4">{f}</li>)}
          </ul>
          <div className="space-y-0 pt-4" aria-label="How a trade idea moves from a room to your wallet">
            {FLOW.map(([title, sub], i) => (
              <div key={title}>
                {i > 0 && <div className="h-8 border-l border-dashed border-muted/60" style={{ marginLeft: `${i * 3.5 - 3.5 + 1.25}rem` }} />}
                <div
                  style={{ marginLeft: `${i * 3.5}rem` }}
                  className={`w-48 border px-3 py-2.5 ${i === FLOW.length - 1 ? "border-accent bg-accent text-bg" : "border-line bg-surface"}`}
                >
                  <p className="text-sm font-medium">{title}</p>
                  <p className={`text-xs ${i === FLOW.length - 1 ? "text-bg/70" : "text-muted"}`}>{sub}</p>
                </div>
              </div>
            ))}
          </div>
          {sample && (
            <div className="max-w-sm space-y-2 border border-line bg-surface p-4">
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
        </div>
      </Band>

      <Band id="how" className="bg-[#161a22] py-20">
        <div className="space-y-10">
          <div className="space-y-4">
            <h2 className={H2}>How VEYRA works</h2>
            <p className="max-w-xl text-xl font-light text-muted">In plain terms: find a room, research a token together, then decide for yourself.</p>
          </div>
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-6 py-7">
                <span className="num pt-1.5 font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div className="space-y-2">
                  <h3 className="text-2xl font-normal">{title}</h3>
                  <p className="max-w-md text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      <Band id="features" className="bg-[#07090e] py-20">
        <div className="space-y-10">
          <h2 className={H2}>What you get</h2>
          <div className="divide-y divide-line border-y border-line">
            {FEATURES.map(([title, text]) => (
              <div key={title} className="space-y-2 py-6">
                <h3 className="text-xl font-medium">{title}</h3>
                <p className="max-w-lg text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </Band>

      <Band className="bg-[#161a22] py-20">
        <div className="space-y-10">
          <h2 className={H2}>Who it’s for</h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {AUDIENCE.map(([title, text]) => (
              <div key={title} className="space-y-2 py-6">
                <h3 className="text-xl font-medium">{title}</h3>
                <p className="max-w-lg text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </Band>

      <Band className="bg-[#07090e] py-20">
        <div className="space-y-10">
          <h2 className={H2}>Where VEYRA is today</h2>
          <div className="space-y-6">
            {ROADMAP.map(([label, tone, items]) => (
              <div key={label} className={`space-y-2 border-l-[3px] pl-4 ${tone === "up" ? "border-l-up" : tone === "accent" ? "border-l-accent" : "border-l-line"}`}>
                <h3 className="font-semibold">{label}</h3>
                <ul className="space-y-1 text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </Band>

      <Band id="faq" className="bg-[#161a22] py-20">
        <div className="space-y-8">
          <h2 className={H2}>Questions</h2>
          <Faq items={FAQ} />
        </div>
      </Band>

      <Band className="bg-[#102241] py-20">
        <div className="space-y-6">
          <h2 className={H2}>Start with a room</h2>
          <p className="max-w-md text-xl font-light">Create an account, join a room and share your first idea in a few minutes.</p>
          <Link href="/login?mode=signup" className="inline-flex min-h-12 items-center bg-white px-6 font-semibold text-bg">Create account</Link>
          <p className="pt-10 text-xs text-white/60">
            For adults aged 18+. Not financial advice. Crypto is risky and you can lose money. Market data by{" "}
            <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>, swaps by Jupiter.
          </p>
        </div>
      </Band>
    </div>
  );
}
