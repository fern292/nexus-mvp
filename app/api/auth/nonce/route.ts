import { NextResponse } from "next/server";
import { createNonce } from "@/lib/siwe";

export const dynamic = "force-dynamic";

/** GET /api/auth/nonce: a one-time value to put in a sign-in message. */
export async function GET() {
  try {
    const nonce = await createNonce();
    return NextResponse.json({ nonce }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[auth] Creating a nonce failed:", err);
    return NextResponse.json({ error: "Sign-in isn't available right now" }, { status: 503 });
  }
}
