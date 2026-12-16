import Link from "next/link";
import { notFound } from "next/navigation";
import { shareIdea } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { SwapPanel } from "@/components/SwapPanel";
import { Change, Source, TokenIcon } from "@/components/TokenBits";
import { getToken, searchTokens } from "@/lib/coingecko";
import { isConfigured } from "@/lib/env";
import { isAddress } from "@/lib/solana";
import { createClient, getUserId } from "@/lib/supabase/server";
import { riskFlags, usd } from "@/lib/token";
import { shortMint } from "@/components/IdeaList";

export default async function TokenPage({ params }: { params: Promise<{ mint: string }> }) {
  if (!isConfigured) return null;
  const { mint } = await params;
  if (!isAddress(mint)) notFound();
  const userId = await getUserId();
  const [result, rooms] = await Promise.all([
    getToken(mint),
    userId
      ? (await createClient()).from("room_members").select("room:rooms(id, name)").eq("user_id", userId)
      : null,
  ]);
  if (result.error !== undefined) return <p role="alert" className="card text-sm text-down">{result.error}</p>;

  const token = result.data;
  const myRooms = ((rooms?.data ?? []) as unknown as { room: { id: string; name: string } }[]).map((r) => r.room);
  const flags = riskFlags(token);
  const lookalikes = await searchTokens(token.symbol);
  const sameTicker = lookalikes.error === undefined
    ? lookalikes.data.tokens.filter((t) => t.symbol.toLowerCase() === token.symbol.toLowerCase() && t.mint !== token.mint)
    : null;
  const stats: [string, string][] = [
    ["Market cap", usd(token.marketCapUsd)],
    ["Fully diluted value", usd(token.fdvUsd)],
    ["24h volume", usd(token.volume24hUsd)],
    ["Liquidity", usd(token.liquidityUsd)],
    ["Holders", token.holders === null ? "Not available" : token.holders.toLocaleString("en-US")],
    ["Top 10 holders", token.top10Percent === null ? "Not available" : `${token.top10Percent.toFixed(1)}%`],
  ];

  return (
    <>
      <section className="flex items-center gap-3">
        <TokenIcon symbol={token.symbol} src={token.image} size={56} />
        <div className="min-w-0">
          <h1 className="text-4xl leading-[1.08] font-light tracking-tight break-words">{token.symbol}</h1>
          <p className="truncate text-sm text-muted">{token.name}</p>
        </div>
      </section>
      <section className="card space-y-3">
        <p className="text-3xl font-semibold">{usd(token.priceUsd)}</p>
        <p className="text-sm">{token.change24h === null ? <span className="text-muted">24h change not available</span> : <><Change value={token.change24h} /> <span className="text-muted">in 24h</span></>}</p>
        <dl className="grid grid-cols-2 gap-3">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs break-all text-muted">Mint: {token.mint}</p>
        <Source at={token.fetchedAt} />
      </section>
      <section className="card space-y-2">
        <h2 className="font-semibold">Risk checks</h2>
        {flags.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-down">{flags.map((f) => <li key={f}>{f}</li>)}</ul>
        ) : (
          <p className="text-sm text-muted">No warnings from the checks we run. That does not mean the token is safe.</p>
        )}
      </section>
      <section className="card space-y-2">
        <h2 className="font-semibold">Identity check</h2>
        <p className="text-sm break-all">This page is for mint <span className="num">{token.mint}</span>.</p>
        {sameTicker === null ? (
          <p className="text-sm text-muted">Could not check for tokens with the same ticker.</p>
        ) : sameTicker.length === 0 ? (
          <p className="text-sm text-muted">No other Solana token with the ticker “{token.symbol}” appeared in CoinGecko search. This check is not exhaustive.</p>
        ) : (
          <>
            <p className="text-sm text-down">{sameTicker.length} other Solana {sameTicker.length === 1 ? "token uses" : "tokens use"} the ticker “{token.symbol}”. Confirm the mint address before you trade.</p>
            <ul className="space-y-1 text-sm">
              {sameTicker.slice(0, 5).map((t) => (
                <li key={t.mint} className="num flex justify-between gap-3">
                  <Link href={`/tokens/${t.mint}`} className="underline">{t.name} · {shortMint(t.mint)}</Link>
                  <span className="text-muted">Liq {usd(t.liquidityUsd)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="text-xs text-muted">VEYRA check using CoinGecko search results, not a CoinGecko rating.</p>
      </section>
      {token.decimals !== null && <SwapPanel token={{ mint: token.mint, symbol: token.symbol, decimals: token.decimals }} />}
      <section className="space-y-3">
        <h2 className="font-semibold">Share to a room</h2>
        {!userId ? (
          <Link href={`/login?next=/tokens/${mint}`} className="btn-ghost">Sign in to share</Link>
        ) : rooms?.error ? (
          <p className="text-sm text-down">Could not load your rooms.</p>
        ) : myRooms.length === 0 ? (
          <Link href="/" className="btn-ghost">Join or create a room first</Link>
        ) : (
          <ActionForm action={shareIdea} className="space-y-3">
            <input type="hidden" name="mint" value={token.mint} />
            <label className="block"><span className="label">Room</span>
              <select name="roomId" className="input">{myRooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
            <label className="block"><span className="label">Outlook</span>
              <select name="outlook" className="input"><option value="bullish">Bullish</option><option value="bearish">Bearish</option></select></label>
            <label className="block"><span className="label">Why are you sharing it?</span>
              <textarea name="reasoning" required minLength={10} maxLength={1000} rows={4} className="input" /></label>
            <Submit>Share idea</Submit>
          </ActionForm>
        )}
      </section>
    </>
  );
}
