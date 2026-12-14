import { num, type Token, type TokenDetail } from "./token.ts";

/* CoinGecko onchain responses are JSON:API: { data, included }. */
type Item = { id?: string; type?: string; attributes?: any; relationships?: any };

const mintFromId = (id: unknown) => (typeof id === "string" ? id.replace(/^solana_/, "") : "");
const image = (url: unknown) => (typeof url === "string" && url.startsWith("https://") ? url : null);

export function parseToken(item: Item): Token {
  const a = item.attributes ?? {};
  return {
    mint: String(a.address ?? mintFromId(item.id)),
    name: String(a.name ?? "Unknown token"),
    symbol: String(a.symbol ?? "?"),
    image: image(a.image_url),
    priceUsd: num(a.price_usd),
    change24h: null,
    marketCapUsd: num(a.market_cap_usd),
    fdvUsd: num(a.fdv_usd),
    volume24hUsd: num(a.volume_usd?.h24),
    liquidityUsd: num(a.total_reserve_in_usd),
  };
}

export function parseDetail(token: any, info: any, fetchedAt: string): TokenDetail {
  const base = parseToken(token.data);
  // Pool price change refers to the pool's base token, so only use pools where that is ours.
  const pool = (token.included ?? []).find(
    (p: Item) => p.type === "pool" && mintFromId(p.relationships?.base_token?.data?.id) === base.mint,
  );
  const extra = info?.data?.attributes ?? {};
  return {
    ...base,
    change24h: num(pool?.attributes?.price_change_percentage?.h24),
    decimals: num(token.data.attributes?.decimals),
    poolCreatedAt: pool?.attributes?.pool_created_at ?? null,
    holders: num(extra.holders?.count),
    top10Percent: num(extra.holders?.distribution_percentage?.top_10),
    mintAuthority: typeof extra.mint_authority === "string" ? extra.mint_authority : null,
    freezeAuthority: typeof extra.freeze_authority === "string" ? extra.freeze_authority : null,
    honeypot: typeof extra.is_honeypot === "boolean" ? extra.is_honeypot : null,
    fetchedAt,
  };
}

/** Pool search results reduced to one row per base token, keeping the first (top ranked) pool. */
export function parseSearch(body: any): Token[] {
  const included = new Map<string, any>((body.included ?? []).map((i: Item) => [i.id, i.attributes]));
  const seen = new Map<string, Token>();
  for (const pool of (body.data ?? []) as Item[]) {
    const id = pool.relationships?.base_token?.data?.id;
    const t = included.get(id);
    if (!t || seen.has(id)) continue;
    const a = pool.attributes ?? {};
    seen.set(id, {
      mint: String(t.address ?? mintFromId(id)),
      name: String(t.name ?? "Unknown token"),
      symbol: String(t.symbol ?? "?"),
      image: image(t.image_url),
      priceUsd: num(a.base_token_price_usd),
      change24h: num(a.price_change_percentage?.h24),
      marketCapUsd: num(a.market_cap_usd),
      fdvUsd: num(a.fdv_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      liquidityUsd: num(a.reserve_in_usd),
    });
  }
  return [...seen.values()].slice(0, 10);
}
