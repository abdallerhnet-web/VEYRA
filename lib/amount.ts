/** Decimal string to integer base units without floating point. Null if invalid or zero. */
export function toBaseUnits(value: string, decimals: number): string | null {
  const match = /^(\d{0,15})(?:\.(\d*))?$/.exec(value.trim());
  if (!match || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) return null;
  const [, whole = "", fraction = ""] = match;
  if (!whole && !fraction) return null;
  if (fraction.length > decimals) return null;
  const units = (whole + fraction.padEnd(decimals, "0")).replace(/^0+/, "");
  return units || null;
}

export function fromBaseUnits(units: string, decimals: number): string {
  if (!/^\d+$/.test(units)) return "?";
  const padded = units.padStart(decimals + 1, "0");
  const whole = padded.slice(0, padded.length - decimals);
  const fraction = padded.slice(padded.length - decimals).replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
}
