export type Token = {
  mint: string;
  name: string;
  symbol: string;
  image: string | null;
  priceUsd: number | null;
  change24h: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  volume24hUsd: number | null;
  liquidityUsd: number | null;
};

export type TokenDetail = Token & {
  decimals: number | null;
  poolCreatedAt: string | null;
  holders: number | null;
  top10Percent: number | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  honeypot: boolean | null;
  fetchedAt: string;
};

export function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function usd(value: number | null): string {
  if (value === null) return "Not available";
  if (value !== 0 && Math.abs(value) < 1) return `$${value.toLocaleString("en-US", { maximumSignificantDigits: 4 })}`;
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    notation: Math.abs(value) >= 1e6 ? "compact" : "standard",
    maximumFractionDigits: 2,
  });
}

export const percent = (value: number | null) =>
  value === null ? "Not available" : `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

/** Plain warnings from the data. An empty list does not mean a token is safe. */
export function riskFlags(token: TokenDetail, now = Date.now()): string[] {
  const flags: string[] = [];
  if (token.honeypot === true) flags.push("Flagged as a honeypot: you may not be able to sell.");
  if (token.mintAuthority === "yes") flags.push("Mint authority is active: more supply can be created.");
  if (token.freezeAuthority === "yes") flags.push("Freeze authority is active: balances can be frozen.");
  if (token.liquidityUsd === null) flags.push("Liquidity is unknown.");
  else if (token.liquidityUsd < 50_000) flags.push("Low liquidity (under $50,000): large price impact is likely.");
  if (token.top10Percent !== null && token.top10Percent > 50) flags.push("Top 10 holders own more than half the supply.");
  if (token.poolCreatedAt && now - Date.parse(token.poolCreatedAt) < 7 * 86_400_000)
    flags.push("Main pool is less than 7 days old.");
  return flags;
}
