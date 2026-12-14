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
          <ul className="space-y-2">
            {result.data.tokens.map((token) => (
              <li key={token.mint}>
                <Link href={`/tokens/${token.mint}`} className="card flex items-center gap-3 hover:border-accent/50">
                  <TokenIcon symbol={token.symbol} src={token.image} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{token.symbol} · {token.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {token.mint.slice(0, 6)}…{token.mint.slice(-6)}
                    </span>
                    <span className="block text-xs text-muted">Liquidity {usd(token.liquidityUsd)}</span>
                  </span>
                  <span className="text-right text-sm">
                    <span className="block">{usd(token.priceUsd)}</span>
                    <Change value={token.change24h} />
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
