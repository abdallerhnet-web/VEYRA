/** Assumptions used for every call evaluation. Shown to users on /methodology. */
export const ASSUMED_POSITION_USD = 1000;
export const FEE_PER_SIDE = 0.003;
export const MIN_SAMPLE = 10;

export type Outlook = "bullish" | "bearish";

export type CallInput = {
  outlook: Outlook;
  entryPrice: number;
  entryLiquidity: number | null;
};

export type CallResult = {
  gross: number;
  net: number | null;
  costs: number | null;
};

/**
 * Estimated price impact of trading `positionUsd` against a pool holding `liquidityUsd` in total.
 * Constant-product approximation: each side holds half the liquidity, impact = x / (reserve + x).
 * Returns null when liquidity is unknown, because the cost cannot be estimated honestly.
 */
export function slippage(positionUsd: number, liquidityUsd: number | null): number | null {
  if (liquidityUsd === null || !(liquidityUsd > 0)) return null;
  const reserve = liquidityUsd / 2;
  return positionUsd / (reserve + positionUsd);
}

/**
 * Mark-to-market return of a call since publication.
 * Bullish: price now / entry price - 1. Bearish: the equivalent of a short, 1 - price now / entry price.
 * Net return subtracts a fee on each side and estimated slippage at entry and now.
 * It is an approximation: costs are subtracted as fractions of the position.
 */
export function evaluateCall(call: CallInput, currentPrice: number, currentLiquidity: number | null): CallResult | null {
  if (!(call.entryPrice > 0) || !(currentPrice > 0)) return null;
  const ratio = currentPrice / call.entryPrice;
  const gross = call.outlook === "bullish" ? ratio - 1 : 1 - ratio;
  const entrySlip = slippage(ASSUMED_POSITION_USD, call.entryLiquidity);
  const exitSlip = slippage(ASSUMED_POSITION_USD, currentLiquidity);
  if (entrySlip === null || exitSlip === null) return { gross, net: null, costs: null };
  const costs = 2 * FEE_PER_SIDE + entrySlip + exitSlip;
  return { gross, net: gross - costs, costs };
}

export type Summary = {
  calls: number;
  priced: number;
  winners: number;
  hitRate: number | null;
  avgGross: number | null;
  avgNet: number | null;
  netSample: number;
  enoughData: boolean;
};

/** Aggregate record. `results` holds one entry per call, null when it could not be evaluated. */
export function summarize(results: (CallResult | null)[]): Summary {
  const priced = results.filter((r): r is CallResult => r !== null);
  const nets = priced.filter((r) => r.net !== null).map((r) => r.net as number);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const winners = priced.filter((r) => r.gross > 0).length;
  return {
    calls: results.length,
    priced: priced.length,
    winners,
    hitRate: priced.length ? winners / priced.length : null,
    avgGross: mean(priced.map((r) => r.gross)),
    avgNet: mean(nets),
    netSample: nets.length,
    enoughData: priced.length >= MIN_SAMPLE,
  };
}
