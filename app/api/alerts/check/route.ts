import { NextResponse } from "next/server";
import { checkEveryAlert } from "@/lib/total-alerts";
import { ApiError, withUser } from "@/lib/api";
import { logError } from "@/lib/log";

/** POST /api/alerts/check: check the current user's price alerts right now. */
export const POST = withUser(async (user) => {
  try {
    return NextResponse.json(await checkEveryAlert(user.id));
  } catch (err) {
    logError("[alerts] Check failed:", err);
    throw new ApiError(502, "Prices couldn't be read just now. Try again in a minute.");
  }
});
