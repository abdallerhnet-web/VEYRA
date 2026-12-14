import { test } from "node:test";
import assert from "node:assert/strict";
import { fromBaseUnits, toBaseUnits } from "../lib/amount.ts";
import { parseDetail, parseSearch } from "../lib/coingecko-parse.ts";
import { riskFlags, usd } from "../lib/token.ts";

test("amounts convert exactly", () => {
  assert.equal(toBaseUnits("0.1", 9), "100000000");
  assert.equal(toBaseUnits("1234567.000001", 6), "1234567000001");
  assert.equal(toBaseUnits(".5", 6), "500000");
  for (const bad of ["", "0", "0.0000000001", "-1", "1e5", "1,5", "."]) assert.equal(toBaseUnits(bad, 9), null, bad);
  assert.equal(fromBaseUnits("100000000", 9), "0.1");
  assert.equal(fromBaseUnits("5", 0), "5");
});

const pool = (base: string, change: string) => ({
  type: "pool",
  relationships: { base_token: { data: { id: `solana_${base}` } } },
  attributes: { price_change_percentage: { h24: change }, pool_created_at: "2026-01-01T00:00:00Z" },
});

test("price change ignores pools where the token is not the base", () => {
  const token = { data: { id: "solana_MINT", attributes: { address: "MINT", price_usd: "2", decimals: 6 } }, included: [pool("OTHER", "99"), pool("MINT", "-3.5")] };
  const detail = parseDetail(token, undefined, "2026-12-14T00:00:00Z");
  assert.equal(detail.change24h, -3.5);
  assert.equal(detail.marketCapUsd, null);
  assert.equal(detail.holders, null);
});

test("search keeps one row per token", () => {
  const p = { relationships: { base_token: { data: { id: "solana_A" } } }, attributes: { base_token_price_usd: "1" } };
  const rows = parseSearch({ data: [p, p], included: [{ id: "solana_A", attributes: { address: "A", symbol: "AAA" } }] });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].priceUsd, 1);
});

test("missing data is never shown as zero", () => {
  assert.equal(usd(null), "Not available");
  const token = parseDetail({ data: { attributes: {} } }, { data: { attributes: { mint_authority: "yes" } } }, "");
  const flags = riskFlags(token);
  assert.ok(flags.some((f) => f.startsWith("Mint authority")));
  assert.ok(flags.includes("Liquidity is unknown."));
});
