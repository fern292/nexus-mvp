import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { requireOwner } from "@/lib/feedback";
import { readVisits, VISIT_RANGES } from "@/lib/visits";

/** GET /api/visits: how often each page was opened. For the owner only. Query: days */
export const GET = withUser(async (user, request: NextRequest) => {
  requireOwner(user);
  const asked = Number(request.nextUrl.searchParams.get("days"));
  const days = VISIT_RANGES.includes(asked) ? asked : VISIT_RANGES[0];
  return NextResponse.json({ data: await readVisits(days) });
});
