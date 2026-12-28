import { NextResponse } from "next/server";
import { checkAlerts } from "@/lib/alert-checker";
import { ApiError, withUser } from "@/lib/api";
import { logError } from "@/lib/log";

/** POST /api/alerts/check: check the current user's price alerts right now. */
export const POST = withUser(async (user) => {
  try {
    return NextResponse.json(await checkAlerts(user.id));
  } catch (err) {
    logError("[alerts] Check failed:", err);
    throw new ApiError(502, "Prices couldn't be read just now. Try again in a minute.");
  }
});
