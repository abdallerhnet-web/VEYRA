import { NextResponse, type NextRequest } from "next/server";
import { jupiter } from "@/lib/jupiter";
import { getUserId } from "@/lib/supabase/server";

/** Forwards a transaction the user has already signed in their own wallet. */
export async function POST(request: NextRequest) {
  if (!(await getUserId())) return NextResponse.json({ error: "Sign in to swap." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const { signedTransaction, requestId } = body ?? {};
  if (typeof signedTransaction !== "string" || signedTransaction.length > 4000 || typeof requestId !== "string" || requestId.length > 200) {
    return NextResponse.json({ error: "Invalid swap request." }, { status: 400 });
  }
  return jupiter("/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ signedTransaction, requestId }),
  });
}
