import Link from "next/link";
import { getTokens } from "@/lib/coingecko";
import { evaluateCall } from "@/lib/calls";
import { percent, usd } from "@/lib/token";
import { Change, Source, TokenIcon } from "./TokenBits";

export const IDEA_COLUMNS =
  "id, mint, outlook, reasoning, created_at, entry_price_usd, entry_price_at, entry_liquidity_usd, content_hash, author:profiles!trade_ideas_author_id_fkey(username)";

export type Idea = {
  id: string;
  mint: string;
  outlook: "bullish" | "bearish";
  reasoning: string;
  created_at: string;
  entry_price_usd: number | string | null;
  entry_price_at: string | null;
  entry_liquidity_usd: number | string | null;
  content_hash: string | null;
  author: { username: string } | null;
  room?: { name: string } | null;
};

export const shortMint = (mint: string) => `${mint.slice(0, 4)}…${mint.slice(-4)}`;
export const when = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;

export function Outlook({ value }: { value: Idea["outlook"] }) {
  return (
    <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${value === "bullish" ? "border-up/40 text-up" : "border-down/40 text-down"}`}>
      {value === "bullish" ? "Bullish" : "Bearish"}
    </span>
  );
}

const numOrNull = (v: number | string | null) => (v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : null);

function CallRecord({ idea, price, liquidity, link }: { idea: Idea; price: number | null; liquidity: number | null; link: boolean }) {
  const entry = numOrNull(idea.entry_price_usd);
  if (entry === null) {
    return <span className="block text-xs text-muted">Published before entry prices were recorded. No performance is shown for this call.</span>;
  }
  const result = price === null ? null : evaluateCall({ outlook: idea.outlook, entryPrice: entry, entryLiquidity: numOrNull(idea.entry_liquidity_usd) }, price, liquidity);
  return (
    <span className="num block space-y-1 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs">
      <span className="block text-muted">
        Entry {usd(entry)} · recorded {idea.entry_price_at ? when(idea.entry_price_at) : "n/a"} · CoinGecko onchain
      </span>
      {result ? (
        <span className="block">
          Now {usd(price)} · since publication{" "}
          <b className={result.gross < 0 ? "text-down" : "text-up"}>{percent(result.gross * 100)}</b>
          {result.net !== null ? (
            <> · after assumed costs <b className={result.net < 0 ? "text-down" : "text-up"}>{percent(result.net * 100)}</b></>
          ) : (
            <span className="text-muted"> · cost estimate unavailable (liquidity unknown)</span>
          )}
        </span>
      ) : (
        <span className="block text-muted">Current price not available, so no return is shown.</span>
      )}
      <span className="block text-muted">
        Record {idea.content_hash?.slice(0, 10) ?? "n/a"} · cannot be edited or deleted
        {link && <> · <a href="/methodology" className="underline">how this is calculated</a></>}
      </span>
    </span>
  );
}

export async function IdeaList({ ideas, expanded = false }: { ideas: Idea[]; expanded?: boolean }) {
  const tokens = await getTokens(ideas.map((i) => i.mint));
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {ideas.map((idea) => {
          const token = tokens.get(idea.mint);
          return (
            <li key={idea.id}>
              {(() => {
                const edge = idea.outlook === "bullish" ? "border-l-up" : "border-l-down";
                const cls = `card block space-y-2.5 border-l-[3px] ${edge}`;
                const body = (
                  <>
                    <span className="flex items-center gap-3">
                      <TokenIcon symbol={token?.symbol ?? "?"} src={token?.image ?? null} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{token ? `${token.symbol} · ${token.name}` : shortMint(idea.mint)}</span>
                        <span className="num block text-sm text-muted">
                          {token ? <>{usd(token.priceUsd)} now</> : "Price unavailable"} <Change value={token?.change24h ?? null} />
                        </span>
                      </span>
                      <Outlook value={idea.outlook} />
                    </span>
                    <span className={`block text-sm break-words whitespace-pre-wrap ${expanded ? "" : "line-clamp-3"}`}>{idea.reasoning}</span>
                    <CallRecord idea={idea} price={token?.priceUsd ?? null} liquidity={token?.liquidityUsd ?? null} link={expanded} />
                    <span className="block text-xs text-muted">
                      {expanded && idea.author ? <a href={`/u/${idea.author.username}`} className="underline">@{idea.author.username}</a> : <>@{idea.author?.username ?? "unknown"}</>}{idea.room ? ` in ${idea.room.name}` : ""} · {when(idea.created_at)}
                    </span>
                  </>
                );
                return expanded ? <div className={cls}>{body}</div> : <Link href={`/ideas/${idea.id}`} className={`${cls} transition-colors hover:bg-raised/50`}>{body}</Link>;
              })()}
            </li>
          );
        })}
      </ul>
      {tokens.size > 0 && <Source />}
    </div>
  );
}
