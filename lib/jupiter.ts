import { NextResponse } from "next/server";

/** Server only: forwards to Jupiter Swap API v2 so the key never reaches the browser. */
export async function jupiter(path: string, init?: RequestInit) {
  const key = process.env.JUPITER_API_KEY;
  if (!key) return NextResponse.json({ error: "Swaps are not configured yet (JUPITER_API_KEY is missing)." }, { status: 503 });
  try {
    const response = await fetch(`https://api.jup.ag/swap/v2${path}`, {
      ...init,
      headers: { ...init?.headers, "x-api-key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    const body = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: body.errorMessage ?? body.error ?? "Jupiter rejected the request." }, { status: 502 });
    }
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: "No response from Jupiter." }, { status: 502 });
  }
}
