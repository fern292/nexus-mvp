import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { receiveSampleCoins } from "@/lib/demo-arrival";
import { allowAttempt } from "@/lib/rate-limit";

/** POST /api/demo/receive: coins arrive in the demo wallet. Body: { size: "few" | "many" } */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!user.isDemo) throw new ApiError(403, "Only a demo wallet can do this");
  const { size } = await readJson(request);
  if (size !== "few" && size !== "many") throw new ApiError(400, "Say few or many");
  if (!(await allowAttempt("receive", user.id))) {
    throw new ApiError(429, "That's a lot of coins. Wait a minute.");
  }
  await receiveSampleCoins(user.id, size);
  return NextResponse.json({ status: "arrived" });
});
