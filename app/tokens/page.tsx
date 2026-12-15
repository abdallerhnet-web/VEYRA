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
      <h1 className="text-2xl font-semibold">Research a token</h1>
      <form action="/tokens" role="search" className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Name, ticker or mint address" aria-label="Search Solana tokens" className="input min-w-0 flex-1" />
        <button className="btn-primary">Search</button>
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
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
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
