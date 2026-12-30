import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { joinAccounts } from "@/lib/join-accounts";
import { allowAttempt } from "@/lib/rate-limit";

/** POST /api/account/join: put another account in this one. Body: { ticket }, from PUT /api/account/ways */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("way-in", user.id))) {
    throw new ApiError(429, "That's a lot of tries. Wait a minute.");
  }
  await joinAccounts(user, (await readJson(request)).ticket);
  return NextResponse.json({ status: "joined" });
});
