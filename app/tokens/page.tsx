import Link from "next/link";
import { redirect } from "next/navigation";
import { Empty } from "@/components/RoomList";
import { Change, Source, TokenIcon } from "@/components/TokenBits";
import { searchTokens } from "@/lib/coingecko";
import { isAddress } from "@/lib/solana";
import { usd } from "@/lib/token";

export const metadata = { title: "Tokens" };

export default async function Tokens({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q ?? "").trim().slice(0, 60);
  if (isAddress(q)) redirect(`/tokens/${q}`);
  const result = q ? await searchTokens(q) : null;

  return (
    <>
      <h1 className="text-4xl leading-[1.08] font-light tracking-tight">Research a token</h1>
      <form action="/tokens" role="search" className="glass flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-5 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20">
        <input name="q" defaultValue={q} placeholder="Name, ticker or mint address" aria-label="Search Solana tokens" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
        <button className="btn-primary min-h-10 px-5 text-sm">Search</button>
      </form>
      {!result ? (
        <Empty>Search Solana tokens to see live data, share an idea or swap.</Empty>
      ) : result.error !== undefined ? (
        <p role="alert" className="card text-sm text-down">{result.error}</p>
      ) : result.data.tokens.length === 0 ? (
        <Empty>No Solana tokens found for “{q}”.</Empty>
      ) : (
        <section className="space-y-2">
          <p className="text-xs text-muted">Tickers can be copied. Check the mint address before you trade.</p>
          <ul className="divide-y divide-white/10 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
            {result.data.tokens.map((token) => (
              <li key={token.mint}>
                <Link href={`/tokens/${token.mint}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-raised/60">
                  <TokenIcon symbol={token.symbol} src={token.image} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold">{token.symbol}</span>
                    <span className="block truncate text-xs text-muted">{token.name} · {token.mint.slice(0, 4)}…{token.mint.slice(-4)}</span>
                  </span>
                  <span className="num text-right">
                    <span className="block text-base font-semibold">{usd(token.priceUsd)}</span>
                    <span className="block text-sm"><Change value={token.change24h} /></span>
                    <span className="block text-xs text-muted">Liq {usd(token.liquidityUsd)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Source at={result.data.fetchedAt} />
        </section>
      )}
    </>
  );
}
