import { NextResponse, type NextRequest } from "next/server";
import { jupiter } from "@/lib/jupiter";
import { isAddress } from "@/lib/solana";
import { getUserId } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (!(await getUserId())) return NextResponse.json({ error: "Sign in to swap." }, { status: 401 });
  const q = request.nextUrl.searchParams;
  const inputMint = q.get("inputMint");
  const outputMint = q.get("outputMint");
  const taker = q.get("taker");
  const amount = q.get("amount") ?? "";
  if (!isAddress(inputMint) || !isAddress(outputMint) || !isAddress(taker) || inputMint === outputMint || !/^[1-9]\d{0,29}$/.test(amount)) {
    return NextResponse.json({ error: "Invalid swap request." }, { status: 400 });
  }
  return jupiter(`/order?${new URLSearchParams({ inputMint, outputMint, amount, taker })}`);
}
