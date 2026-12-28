import { NextResponse, type NextRequest } from "next/server";
import { allowAttempt, clientIp } from "@/lib/rate-limit";
import { createNonce } from "@/lib/siwe";
import { logError } from "@/lib/log";

export const dynamic = "force-dynamic";

/** GET /api/auth/nonce: a one-time value to put in a sign-in message. */
export async function GET(request: NextRequest) {
  try {
    if (!(await allowAttempt("sign-in", clientIp(Object.fromEntries(request.headers))))) {
      return NextResponse.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
    }
    const nonce = await createNonce();
    return NextResponse.json({ nonce }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    logError("[auth] Creating a nonce failed:", err);
    return NextResponse.json({ error: "Sign-in isn't available right now" }, { status: 503 });
  }
}
