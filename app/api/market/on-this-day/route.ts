import { type NextRequest, NextResponse } from "next/server";
import { ApiError, FOR_EVERYONE, withVisitor } from "@/lib/api";
import { isMonthDay } from "@/lib/on-this-day";
import { readOnThisDay } from "@/lib/read-bitcoin";

/** GET /api/market/on-this-day?day=03-12: what Bitcoin cost on that day in each year. */
export const GET = withVisitor(async (_userId, request: NextRequest) => {
  const day = request.nextUrl.searchParams.get("day");
  if (!isMonthDay(day)) throw new ApiError(400, "Pick a day of the year");
  return NextResponse.json({ data: await readOnThisDay(day) }, FOR_EVERYONE);
});
