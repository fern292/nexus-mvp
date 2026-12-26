import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { getSummary, refreshPrices } from "@/lib/portfolio";
import { readScope } from "@/lib/scope";

/** GET /api/dashboard/summary: total value, 24h change and counts. Query: portfolioId */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  await refreshPrices(user.id);
  return NextResponse.json(await getSummary(scope));
});
