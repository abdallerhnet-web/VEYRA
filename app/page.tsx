import Link from "next/link";
import { redirect } from "next/navigation";
import { isConfigured } from "@/lib/env";
import { getUserId } from "@/lib/supabase/server";

const POINTS = [
  ["Check the token before you trade", "Live price, market cap, liquidity, holders and plain warnings, straight from CoinGecko."],
  ["Share ideas with your community", "Post a token as bullish or bearish, explain why, and talk it through in the room."],
  ["Swap from your own wallet", "Pick your own amount and approve every trade yourself. VEYRA never holds your keys."],
];

export default async function Landing() {
  if (!isConfigured) return null;
  if (await getUserId()) redirect("/discover");

  return (
    <>
      <section className="space-y-5 pt-6 pb-2">
        <h1 className="text-5xl leading-[1.02] font-semibold sm:text-6xl">
          Discover together.<br />Learn together.<br /><span className="text-muted">Trade independently.</span>
        </h1>
        <p className="max-w-md text-lg text-muted">
          Trading rooms for Solana communities. Research tokens as a group, then make your own call.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login?mode=signup" className="btn-primary">Create account</Link>
          <Link href="/login" className="btn-ghost">Sign in</Link>
        </div>
        <Link href="/discover" className="inline-block text-sm text-accent">Browse public rooms without an account</Link>
      </section>

      <section className="divide-y divide-line border-y border-line">
        {POINTS.map(([title, text]) => (
          <div key={title} className="space-y-1 py-5">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="max-w-lg text-muted">{text}</p>
          </div>
        ))}
      </section>

      <p className="pb-4 text-xs text-muted">
        For adults aged 18+. Not financial advice. Crypto is risky and you can lose money. Market data by{" "}
        <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>, swaps by Jupiter.
      </p>
    </>
  );
}
