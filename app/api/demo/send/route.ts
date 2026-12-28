import { NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { sendSampleCoins } from "@/lib/demo-arrival";
import { allowAttempt } from "@/lib/rate-limit";

/** POST /api/demo/send: coins leave the demo wallet, to show the warning for it. */
export const POST = withUser(async (user) => {
  if (!user.isDemo) throw new ApiError(403, "Only a demo wallet can do this");
  if (!(await allowAttempt("receive", user.id))) {
    throw new ApiError(429, "That's a lot of coins. Wait a minute.");
  }
  await sendSampleCoins(user.id);
  return NextResponse.json({ status: "left" });
});
