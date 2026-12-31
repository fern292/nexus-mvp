import { type NextRequest, NextResponse } from "next/server";
import { ApiError, FOR_EVERYONE, withVisitor } from "@/lib/api";
import { logError } from "@/lib/log";
import { PLACE_IDS } from "@/lib/networks";
import { allowAttempt, clientIp } from "@/lib/rate-limit";
import { readAnyTransaction } from "@/lib/read-transaction";
import { isTransactionHash } from "@/lib/transaction";

export const maxDuration = 60;

/** GET /api/market/transaction?network=1&hash=0x…: what one transaction did. */
export const GET = withVisitor(async (userId, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const network = Number(params.get("network"));
  const hash = params.get("hash") ?? "";
  if (!PLACE_IDS.includes(network) || !isTransactionHash(network, hash)) {
    throw new ApiError(400, "That isn't a transaction");
  }
  // Each one takes several questions to a network.
  const who = userId ?? clientIp(Object.fromEntries(request.headers));
  if (!(await allowAttempt("transaction", who, { max: 15 }))) {
    throw new ApiError(429, "That's a lot at once. Wait a minute.");
  }
  try {
    const data = await readAnyTransaction({ network, hash });
    // One that waits can be done any moment.
    return NextResponse.json({ data }, data.state === "waiting" ? undefined : FOR_EVERYONE);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    logError("[transaction] Reading failed:", err);
    throw new ApiError(502, "The network didn't answer. Try again in a minute.");
  }
});
