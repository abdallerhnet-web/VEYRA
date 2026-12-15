import Link from "next/link";
import { redirect } from "next/navigation";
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

const ICONS = [
  "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5",
  "M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z",
  "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 8c0-3 2.7-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5M21 18c0-2-1.5-3.5-3.5-4",
  "M4 5h16v11H9l-5 4V5Z",
  "M7 7h13l-3-3M17 17H4l3 3",
  "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm4 15h.01",
];

const BARS = [430, 360, 288, 216, 156];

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

export default async function Landing() {
  if (!isConfigured) return null;
  if (await getUserId()) redirect("/discover");
  const sample = (await getTokens([SAMPLE_MINT])).get(SAMPLE_MINT);

  return (
    <div className="space-y-20 pb-6">
      <style>{"body > header { display: none }"}</style>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[700px]">
        <div className="glow" />
        <div className="bars">
          {BARS.map((h, i) => (
            <span key={`l${h}`} className="bar" style={{ "--h": h, left: `${i * 5.8}vw` } as React.CSSProperties} />
          ))}
          {BARS.map((h, i) => (
            <span key={`r${h}`} className="bar" style={{ "--h": h, right: `${i * 5.8}vw` } as React.CSSProperties} />
          ))}
        </div>
      </div>

      <nav className="-mx-1 flex items-center justify-between gap-3 pt-4" aria-label="Main">
        <Link href="/" aria-label="VEYRA home"><Logo /></Link>
        <div className="glass hidden gap-6 rounded-2xl px-6 py-3 text-sm text-muted sm:flex">
          <a href="#how" className="transition-colors hover:text-accent">How it works</a>
          <a href="#features" className="transition-colors hover:text-accent">Features</a>
          <a href="#faq" className="transition-colors hover:text-accent">FAQs</a>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl border border-accent px-4 py-2.5 text-sm font-medium text-accent">Sign in</Link>
          <Link href="/login?mode=signup" className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-bg">Get started</Link>
        </div>
      </nav>

      <section className="space-y-6 pt-10 text-center">
        <span className="inline-block rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent">Solana community trading</span>
        <h1 className="text-5xl leading-[1.04] font-extrabold sm:text-6xl">
          Discover together.<br />Learn together.<br />Trade independently.
        </h1>
        <p className="mx-auto max-w-md text-lg text-muted">
          Trading rooms for Solana communities. Research tokens as a group with live data, then make your own call.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/login?mode=signup" className="inline-flex min-h-12 items-center rounded-xl bg-white px-6 font-semibold text-bg transition-transform hover:-translate-y-px">Create account</Link>
          <Link href="/discover" className="btn-ghost">Browse public rooms</Link>
        </div>

        {sample && (
          <div className="glass mx-auto max-w-sm space-y-2 rounded-3xl p-4 text-left">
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

      <section id="how" className="scroll-mt-6 space-y-6">
        <h2 className="text-3xl font-bold">How it works</h2>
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

      <section id="features" className="scroll-mt-6 space-y-6">
        <h2 className="text-3xl font-bold">What you get</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FEATURES.map(([title, text], i) => (
            <div key={title} className="flex gap-4 rounded-3xl border border-line bg-surface p-4 transition-colors hover:border-accent/50">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-raised text-ink">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[i]} /></svg>
              </span>
              <div className="space-y-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-6 text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-bold">Who it’s for</h2>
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
        <h2 className="text-3xl font-bold">Where VEYRA is today</h2>
        <div className="space-y-5">
          {ROADMAP.map(([label, tone, items]) => (
            <div key={label} className={`space-y-2 border-l-[3px] pl-4 ${tone === "up" ? "border-l-up" : tone === "accent" ? "border-l-accent" : "border-l-line"}`}>
              <h3 className="font-semibold">{label}</h3>
              <ul className="space-y-1 text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-6 space-y-5">
        <h2 className="text-3xl font-bold">Questions</h2>
        <Faq items={FAQ} />
      </section>

      <section className="glass space-y-4 rounded-3xl px-5 py-8 text-center">
        <h2 className="text-3xl font-bold">Start with a room</h2>
        <p className="mx-auto max-w-md text-muted">Create an account, join a room and share your first idea in a few minutes.</p>
        <Link href="/login?mode=signup" className="inline-flex min-h-12 items-center rounded-xl bg-white px-6 font-semibold text-bg">Create account</Link>
      </section>

      <p className="text-xs text-muted">
        For adults aged 18+. Not financial advice. Crypto is risky and you can lose money. Market data by{" "}
        <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>, swaps by Jupiter.
      </p>
    </div>
  );
}
