import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { readSafety } from "@/lib/coin-safety";
import { isCoinKey } from "@/lib/networks";
import { allowAttempt } from "@/lib/rate-limit";

/** GET /api/tokens/risk?contract=: signs that a coin could be a scam, before someone adds it. */
export const GET = withUser(async (user, request: NextRequest) => {
  const contract = (request.nextUrl.searchParams.get("contract") ?? "").toLowerCase();
  if (contract.length > 200 || !isCoinKey(contract)) throw new ApiError(400, "Pick a token");
  if (!(await allowAttempt("token-risk", user.id, { max: 30 }))) {
    throw new ApiError(429, "That's a lot of searching. Wait a minute.");
  }
  return NextResponse.json({ data: await readSafety({ id: null, contract }) });
});
