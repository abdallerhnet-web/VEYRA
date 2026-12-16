import { parseDetail, parseSearch, parseToken } from "./coingecko-parse";
import type { Token, TokenDetail } from "./token";

const PLANS = [
  { base: "https://pro-api.coingecko.com/api/v3", header: "x-cg-pro-api-key" }, // Analyst and other paid keys
  { base: "https://api.coingecko.com/api/v3", header: "x-cg-demo-api-key" }, // free Demo keys
];
let preferred = 0;

export type Result<T> = { data: T; error?: never } | { data?: never; error: string };

/** Server only. Works with either a paid or a Demo key. */
async function get(path: string, fresh = false): Promise<Result<{ body: any; fetchedAt: string }>> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) return { error: "Market data is not configured yet (COINGECKO_API_KEY is missing)." };

  for (const index of [preferred, 1 - preferred]) {
    const plan = PLANS[index];
    try {
      const response = await fetch(plan.base + path, {
        headers: { [plan.header]: key, accept: "application/json" },
        ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 30 } }),
        signal: AbortSignal.timeout(8000),
      });
      // A key sent to the wrong plan's host is rejected with 400 or 401.
      if (response.status === 400 || response.status === 401) continue;
      if (response.status === 404) return { error: "CoinGecko has no data for this token." };
      if (response.status === 429) return { error: "CoinGecko rate limit reached. Try again in a minute." };
      if (!response.ok) return { error: "CoinGecko is unavailable right now." };
      preferred = index;
      const date = response.headers.get("date");
      return { data: { body: await response.json(), fetchedAt: new Date(date ?? Date.now()).toISOString() } };
    } catch {
      return { error: "Could not reach CoinGecko. Try again." };
    }
  }
  return { error: "CoinGecko rejected the API key." };
}

export async function searchTokens(query: string): Promise<Result<{ tokens: Token[]; fetchedAt: string }>> {
  const result = await get(
    `/onchain/search/pools?network=solana&include=base_token&query=${encodeURIComponent(query)}`,
  );
  if (result.error !== undefined) return { error: result.error };
  return { data: { tokens: parseSearch(result.data.body), fetchedAt: result.data.fetchedAt } };
}

/** `fresh` skips the 30 second cache. Used when a price is recorded as evidence. */
export async function getToken(mint: string, opts: { fresh?: boolean } = {}): Promise<Result<TokenDetail>> {
  const [token, info] = await Promise.all([
    get(`/onchain/networks/solana/tokens/${mint}?include=top_pools`, opts.fresh),
    get(`/onchain/networks/solana/tokens/${mint}/info`, opts.fresh),
  ]);
  if (token.error !== undefined) return { error: token.error };
  return { data: parseDetail(token.data.body, info.data?.body, token.data.fetchedAt) };
}

/** Current data for the tokens in a list of ideas. Missing entries are simply absent. */
export async function getTokens(mints: string[]): Promise<Map<string, Token>> {
  const unique = [...new Set(mints)].slice(0, 30);
  if (!unique.length) return new Map();
  const result = await get(`/onchain/networks/solana/tokens/multi/${unique.join(",")}`);
  const items: any[] = result.data?.body?.data ?? [];
  return new Map(items.map(parseToken).map((t) => [t.mint, t]));
}
