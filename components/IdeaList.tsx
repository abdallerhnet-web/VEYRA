import Link from "next/link";
import { getTokens } from "@/lib/coingecko";
import { usd } from "@/lib/token";
import { Change, Source, TokenIcon } from "./TokenBits";

export const IDEA_COLUMNS = "id, mint, outlook, reasoning, created_at, author:profiles!trade_ideas_author_id_fkey(username)";

export type Idea = {
  id: string;
  mint: string;
  outlook: "bullish" | "bearish";
  reasoning: string;
  created_at: string;
  author: { username: string } | null;
  room?: { name: string } | null;
};

export const shortMint = (mint: string) => `${mint.slice(0, 4)}…${mint.slice(-4)}`;
export const when = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;

export function Outlook({ value }: { value: Idea["outlook"] }) {
  return (
    <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${value === "bullish" ? "border-accent/40 text-accent" : "border-down/40 text-down"}`}>
      {value === "bullish" ? "Bullish" : "Bearish"}
    </span>
  );
}

export async function IdeaList({ ideas }: { ideas: Idea[] }) {
  const tokens = await getTokens(ideas.map((i) => i.mint));
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {ideas.map((idea) => {
          const token = tokens.get(idea.mint);
          return (
            <li key={idea.id}>
              <Link href={`/ideas/${idea.id}`} className="card block space-y-2 hover:border-accent/50">
                <span className="flex items-center gap-3">
                  <TokenIcon symbol={token?.symbol ?? "?"} src={token?.image ?? null} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{token ? `${token.symbol} · ${token.name}` : shortMint(idea.mint)}</span>
                    <span className="block text-sm text-muted">
                      {token ? <>{usd(token.priceUsd)} now</> : "Price unavailable"} <Change value={token?.change24h ?? null} />
                    </span>
                  </span>
                  <Outlook value={idea.outlook} />
                </span>
                <span className="line-clamp-3 block text-sm break-words">{idea.reasoning}</span>
                <span className="block text-xs text-muted">
                  @{idea.author?.username ?? "unknown"}{idea.room ? ` in ${idea.room.name}` : ""} · {when(idea.created_at)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {tokens.size > 0 && <Source />}
    </div>
  );
}
