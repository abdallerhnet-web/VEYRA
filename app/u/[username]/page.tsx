import { notFound } from "next/navigation";
import { IDEA_COLUMNS, IdeaList, type Idea } from "@/components/IdeaList";
import { Empty } from "@/components/RoomList";
import { Source } from "@/components/TokenBits";
import { getTokens } from "@/lib/coingecko";
import { evaluateCall, MIN_SAMPLE, summarize } from "@/lib/calls";
import { isConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { percent } from "@/lib/token";
import { USERNAME_RE } from "@/lib/validation";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return { title: `@${(await params).username}` };
}

export default async function Trader({ params }: { params: Promise<{ username: string }> }) {
  if (!isConfigured) return null;
  const { username } = await params;
  if (!USERNAME_RE.test(username)) notFound();
  const supabase = await createClient();
  const { data: profile, error } = await supabase.from("profiles").select("id, username, created_at").eq("username", username).maybeSingle();
  if (error) throw new Error("Could not load profile");
  if (!profile) notFound();

  const { data, error: ideasError } = await supabase
    .from("trade_ideas")
    .select(`${IDEA_COLUMNS}, room:rooms!inner(name, is_private)`)
    .eq("author_id", profile.id)
    .eq("room.is_private", false)
    .order("created_at", { ascending: false })
    .limit(30);
  if (ideasError) throw new Error("Could not load calls");
  const ideas = (data ?? []) as unknown as Idea[];
  const tokens = await getTokens(ideas.map((i) => i.mint));
  const results = ideas.map((i) => {
    const t = tokens.get(i.mint);
    const entry = i.entry_price_usd === null ? null : Number(i.entry_price_usd);
    if (entry === null || !t || t.priceUsd === null) return null;
    const liq = i.entry_liquidity_usd === null ? null : Number(i.entry_liquidity_usd);
    return evaluateCall({ outlook: i.outlook, entryPrice: entry, entryLiquidity: liq }, t.priceUsd, t.liquidityUsd);
  });
  const s = summarize(results);

  return (
    <>
      <section className="space-y-2">
        <h1 className="text-4xl leading-[1.08] font-light tracking-tight">@{profile.username}</h1>
        <p className="text-sm text-muted">Member since {profile.created_at.slice(0, 10)}</p>
      </section>
      <section className="card space-y-3">
        <h2 className="text-xl font-medium">Call record</h2>
        <p className="text-sm text-muted">
          Public calls only. Every call keeps its original text and the CoinGecko price at publication, and cannot be edited or deleted.
          Returns are mark-to-market from that price to the latest CoinGecko price, not settled outcomes.
        </p>
        <dl className="num grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-xs text-muted">Public calls</dt><dd className="font-medium">{s.calls}</dd></div>
          <div><dt className="text-xs text-muted">With a price record</dt><dd className="font-medium">{s.priced}</dd></div>
          <div><dt className="text-xs text-muted">Up since publication</dt><dd className="font-medium">{s.hitRate === null ? "Not available" : `${s.winners} of ${s.priced} (${(s.hitRate * 100).toFixed(0)}%)`}</dd></div>
          <div><dt className="text-xs text-muted">Average gross return</dt><dd className="font-medium">{s.avgGross === null ? "Not available" : percent(s.avgGross * 100)}</dd></div>
          <div><dt className="text-xs text-muted">Average after assumed costs</dt><dd className="font-medium">{s.avgNet === null ? "Not available" : `${percent(s.avgNet * 100)} (${s.netSample} calls)`}</dd></div>
        </dl>
        {!s.enoughData && (
          <p className="text-xs text-muted">Fewer than {MIN_SAMPLE} calls with a price record. These numbers are too few to say anything about skill.</p>
        )}
        <p className="text-xs text-muted">
          VEYRA does not assign reputation scores or tiers yet. <a href="/methodology" className="underline">How these numbers are calculated</a>.
        </p>
        {tokens.size > 0 && <Source />}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-medium">Calls</h2>
        {ideas.length ? <IdeaList ideas={ideas} /> : <Empty>No public calls yet.</Empty>}
      </section>
    </>
  );
}
