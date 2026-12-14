import { percent } from "@/lib/token";

export function TokenIcon({ symbol, src, size = 40 }: { symbol: string; src: string | null; size?: number }) {
  const style = { width: size, height: size };
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" style={style} referrerPolicy="no-referrer" className="shrink-0 rounded-full object-cover" />
  ) : (
    <span style={style} className="grid shrink-0 place-items-center rounded-full bg-raised text-sm font-semibold text-accent">
      {symbol.charAt(0).toUpperCase()}
    </span>
  );
}

export const Change = ({ value }: { value: number | null }) =>
  value === null ? null : <span className={value < 0 ? "text-down" : "text-accent"}>{percent(value)}</span>;

export function Source({ at }: { at?: string }) {
  return (
    <p className="text-xs text-muted">
      <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">Data provided by CoinGecko</a>
      {at && ` · Updated ${at.slice(0, 19).replace("T", " ")} UTC`}
    </p>
  );
}
