import { NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { createPass } from "@/lib/live";
import { allowAttempt } from "@/lib/rate-limit";
import { walletEventsEnabled } from "@/lib/wallet-events";

export const dynamic = "force-dynamic";

/**
 * GET /api/live: a pass to hear about changes to your own account. Null when that isn't set up, and
 * in the demo: the service counts people, and each visit to the demo would be a new one.
 */
export const GET = withUser(async (user) => {
  const data = user.isDemo ? null : createPass(user.id, walletEventsEnabled());
  if (data && !(await allowAttempt("live", user.id, { max: 30 }))) {
    throw new ApiError(429, "That's a lot of connections. Wait a minute.");
  }
  return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
});
