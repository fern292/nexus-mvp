import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { tryPlan } from "@/lib/plans";

/** GET /api/plans/result?contract=&usd=50&every=week&years=3: what buying regularly would have made. */
export const GET = withUser(async (user, request: NextRequest) => {
  const read = (name: string) => request.nextUrl.searchParams.get(name);
  const data = await tryPlan(user.id, {
    contract: read("contract"),
    usd: read("usd"),
    every: read("every"),
    years: read("years"),
  });
  return NextResponse.json({ data });
});
