import assert from "node:assert/strict";
import test from "node:test";
import { signPrice } from "../lib/attest.ts";
import { ASSUMED_POSITION_USD, evaluateCall, slippage, summarize } from "../lib/calls.ts";

const close = (a: number | null, b: number, eps = 1e-9) => {
  assert.ok(a !== null && Math.abs(a - b) < eps, `${a} is not within ${eps} of ${b}`);
};

test("signature matches the database test vector", () => {
  const sig = signPrice("test-secret-test-secret-test-secret", {
    mint: "M", price: "1.5", at: "2026-01-01T00:00:00.000Z", liquidity: "250000",
  });
  assert.equal(sig, "156602827d18aeae92025a4623ea16b783f2f1b1bfbbc7c74998d95e35335b24");
});

test("slippage uses half the liquidity as the reserve", () => {
  close(slippage(1000, 200_000), 1000 / (100_000 + 1000));
  assert.equal(slippage(1000, null), null);
  assert.equal(slippage(1000, 0), null);
});

test("bullish call that rises 10% has +10% gross", () => {
  const r = evaluateCall({ outlook: "bullish", entryPrice: 1, entryLiquidity: 200_000 }, 1.1, 200_000);
  close(r!.gross, 0.1);
  const slip = 1000 / (100_000 + 1000);
  close(r!.costs, 0.006 + 2 * slip);
  close(r!.net, 0.1 - 0.006 - 2 * slip);
});

test("bearish call profits when price falls and loses when it rises", () => {
  close(evaluateCall({ outlook: "bearish", entryPrice: 1, entryLiquidity: null }, 0.9, null)!.gross, 0.1);
  close(evaluateCall({ outlook: "bearish", entryPrice: 1, entryLiquidity: null }, 1.25, null)!.gross, -0.25);
});

test("unknown liquidity gives no net return instead of a guess", () => {
  const r = evaluateCall({ outlook: "bullish", entryPrice: 1, entryLiquidity: null }, 2, 100_000);
  close(r!.gross, 1);
  assert.equal(r!.net, null);
  assert.equal(r!.costs, null);
});

test("invalid prices are not evaluated", () => {
  assert.equal(evaluateCall({ outlook: "bullish", entryPrice: 0, entryLiquidity: 1 }, 1, 1), null);
  assert.equal(evaluateCall({ outlook: "bullish", entryPrice: 1, entryLiquidity: 1 }, 0, 1), null);
});

test("summary counts winners and flags small samples", () => {
  const s = summarize([{ gross: 0.2, net: 0.1, costs: 0.1 }, { gross: -0.1, net: -0.2, costs: 0.1 }, null, { gross: 0.05, net: null, costs: null }]);
  assert.equal(s.calls, 4);
  assert.equal(s.priced, 3);
  assert.equal(s.winners, 2);
  close(s.hitRate, 2 / 3);
  close(s.avgGross, (0.2 - 0.1 + 0.05) / 3);
  close(s.avgNet, -0.05);
  assert.equal(s.netSample, 2);
  assert.equal(s.enoughData, false);
});

test("assumed position size is documented", () => {
  assert.equal(ASSUMED_POSITION_USD, 1000);
});
