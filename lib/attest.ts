import { createHmac } from "node:crypto";

/** The exact strings that are signed. The database re-computes the signature from the same strings. */
export type PriceRecord = { mint: string; price: string; at: string; liquidity: string };

export const attestationMessage = (r: PriceRecord) => `${r.mint}|${r.price}|${r.at}|${r.liquidity}`;

export const signPrice = (secret: string, r: PriceRecord) =>
  createHmac("sha256", secret).update(attestationMessage(r)).digest("hex");
