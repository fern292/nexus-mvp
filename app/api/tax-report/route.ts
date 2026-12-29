import { NextRequest, NextResponse } from "next/server";
import { readYear, withUser } from "@/lib/api";
import { readTaxReport } from "@/lib/purchases";
import { readMethod } from "@/lib/tax-report";

/**
 * GET /api/tax-report?year=2026: what was sold that year, the coins bought first going first. With
 * &method=average each costs the average of all.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const method = readMethod(params.get("method"));
  return NextResponse.json({ data: await readTaxReport(user.id, readYear(params), method) });
});
