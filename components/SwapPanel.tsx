"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ConnectionProvider, useWallet, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider, WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { clusterApiUrl, VersionedTransaction } from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";
import { fromBaseUnits, toBaseUnits } from "@/lib/amount";
import { SOL, USDC } from "@/lib/solana";

type Coin = { symbol: string; mint: string; decimals: number };
type Quote = {
  transaction: string | null;
  requestId: string;
  outAmount: string;
  otherAmountThreshold?: string;
  priceImpact?: number;
  slippageBps?: number;
  feeBps?: number;
  errorMessage?: string;
  input: Coin;
  output: Coin;
  amount: string;
  taker: string;
};
type Outcome = { kind: "success" | "failed" | "unknown"; text: string; signature?: string };

const QUOTE_LIFETIME_MS = 45_000;

export function SwapPanel({ token }: { token: Coin }) {
  const endpoint = useMemo(() => process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("mainnet-beta"), []);
  return (
    <ConnectionProvider endpoint={endpoint}>
      {/* Wallet Standard wallets are detected automatically. */}
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider>
          <Swap token={token} />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

function Swap({ token }: { token: Coin }) {
  const { publicKey, signTransaction } = useWallet();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [pay, setPay] = useState<Coin>(token.mint === SOL.mint ? USDC : SOL);
  const [value, setValue] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const signing = useRef(false);

  const payOptions = [SOL, USDC].filter((c) => c.mint !== token.mint);
  const input = side === "buy" ? pay : token;
  const output = side === "buy" ? token : pay;
  const wallet = publicKey?.toBase58() ?? "";

  // Any change to the request makes the old quote invalid.
  useEffect(() => {
    setQuote(null);
    setError("");
    setAccepted(false);
  }, [side, pay, value, wallet]);

  useEffect(() => {
    if (!quote) return;
    const timer = setTimeout(() => {
      if (signing.current) return;
      setQuote(null);
      setError("Quote expired. Get a new one.");
    }, QUOTE_LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [quote]);

  async function getQuote() {
    setError("");
    setOutcome(null);
    const amount = toBaseUnits(value, input.decimals);
    if (!amount) return setError(`Enter a valid ${input.symbol} amount.`);
    setBusy("Getting quote…");
    try {
      const params = new URLSearchParams({ inputMint: input.mint, outputMint: output.mint, amount, taker: wallet });
      const response = await fetch(`/api/swap/order?${params}`);
      const body = await response.json();
      if (!response.ok) setError(body.error ?? "Could not get a quote.");
      else if (!body.transaction) setError(body.errorMessage ?? "No route for this swap. Check your balance and amount.");
      else setQuote({ ...body, input, output, amount, taker: wallet });
    } catch {
      setError("Could not get a quote. Check your connection.");
    } finally {
      setBusy("");
    }
  }

  async function approve() {
    if (!quote?.transaction || !signTransaction || quote.taker !== wallet) return;
    setError("");
    setBusy("Approve in your wallet…");
    signing.current = true;
    let signed: string;
    try {
      const bytes = Uint8Array.from(atob(quote.transaction), (c) => c.charCodeAt(0));
      const transaction = await signTransaction(VersionedTransaction.deserialize(bytes));
      signed = btoa(String.fromCharCode(...transaction.serialize()));
    } catch {
      signing.current = false;
      setBusy("");
      return setError("Not signed. Nothing was sent.");
    }
    signing.current = false;

    setBusy("Sending…");
    const requestId = quote.requestId;
    setQuote(null);
    try {
      const response = await fetch("/api/swap/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signedTransaction: signed, requestId }),
      });
      const body = await response.json();
      if (body.status === "Success") setOutcome({ kind: "success", text: "Swap confirmed.", signature: body.signature });
      else if (body.status === "Failed")
        setOutcome({
          kind: "failed",
          text:
            body.code === -1005
              ? "The swap expired because approval took too long. Nothing was swapped. Review again and approve within about 30 seconds."
              : `Swap failed (code ${body.code}). Nothing was swapped unless your wallet shows otherwise.`,
          signature: body.signature,
        });
      else setOutcome({ kind: "unknown", text: body.error ?? "Result unknown." });
    } catch {
      setOutcome({ kind: "unknown", text: "Connection lost after signing." });
    } finally {
      setBusy("");
    }
  }

  const impact = Math.abs(quote?.priceImpact ?? 0);
  const rows: [string, string][] = quote
    ? [
        ["You pay", `${fromBaseUnits(quote.amount, quote.input.decimals)} ${quote.input.symbol}`],
        ["You receive (estimate)", `${fromBaseUnits(quote.outAmount, quote.output.decimals)} ${quote.output.symbol}`],
        ...(quote.otherAmountThreshold
          ? [["Minimum received", `${fromBaseUnits(quote.otherAmountThreshold, quote.output.decimals)} ${quote.output.symbol}`] as [string, string]]
          : []),
        ["Price impact", quote.priceImpact === undefined ? "Not provided" : `${quote.priceImpact.toFixed(2)}%`],
        ["Fee", quote.feeBps === undefined ? "Not provided" : `${(quote.feeBps / 100).toFixed(2)}%`],
        ["Slippage limit", quote.slippageBps === undefined ? "Not provided" : `${(quote.slippageBps / 100).toFixed(2)}%`],
      ]
    : [];

  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Swap with Jupiter</h2>
        <WalletMultiButton />
      </div>
      {!publicKey ? (
        <p className="text-sm text-muted">Connect a wallet to swap. On a phone, you can also open this page inside your wallet app's browser.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {(["buy", "sell"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)} className={side === s ? "btn-primary" : "btn-ghost"}>
                {s === "buy" ? "Buy" : "Sell"}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="label">{side === "buy" ? "Pay with" : "Receive"}</span>
            <select className="input" value={pay.mint} onChange={(e) => setPay(payOptions.find((c) => c.mint === e.target.value) ?? SOL)}>
              {payOptions.map((c) => <option key={c.mint} value={c.mint}>{c.symbol}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Amount ({input.symbol})</span>
            <input className="input" inputMode="decimal" placeholder="0.0" value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
          {!quote && (
            <button type="button" className="btn-primary w-full" disabled={Boolean(busy) || !value} onClick={getQuote}>
              {busy || "Review swap"}
            </button>
          )}
        </>
      )}
      {quote && (
        <div className="space-y-3">
          <dl className="space-y-1 text-sm">
            {rows.map(([label, text]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-muted">{label}</dt>
                <dd className="break-all text-right">{text}</dd>
              </div>
            ))}
          </dl>
          {impact > 5 && (
            <label className="flex items-start gap-2 text-sm text-down">
              <input type="checkbox" className="mt-1 size-4" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
              Price impact is high. I understand I may lose value.
            </label>
          )}
          <button type="button" className="btn-primary w-full" disabled={Boolean(busy) || (impact > 5 && !accepted)} onClick={approve}>
            {busy || "Approve in wallet"}
          </button>
        </div>
      )}
      {busy && !quote && <p role="status" className="text-sm text-muted">{busy}</p>}
      {error && <p role="alert" className="text-sm text-down">{error}</p>}
      {outcome && (
        <div role="status" className={`text-sm ${outcome.kind === "success" ? "text-accent" : "text-down"}`}>
          <p>{outcome.text}{outcome.kind === "unknown" && " Check your wallet activity before trying again."}</p>
          {outcome.signature && (
            <a className="underline" href={`https://solscan.io/tx/${outcome.signature}`} target="_blank" rel="noreferrer">View on Solscan</a>
          )}
        </div>
      )}
      <p className="text-xs text-muted">VEYRA never holds your keys and never trades for you. Not financial advice.</p>
    </section>
  );
}
