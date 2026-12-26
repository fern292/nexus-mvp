import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { getSummary, refreshPrices } from "@/lib/portfolio";

/** GET /api/dashboard/summary: total value, 24h change and counts. */
export const GET = withUser(async (user) => {
  await refreshPrices(user.id);
  return NextResponse.json(await getSummary(user.id));
});
