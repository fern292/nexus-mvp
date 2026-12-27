import { NextRequest, NextResponse } from "next/server";
import { readYear, withUser } from "@/lib/api";
import { readTaxReport } from "@/lib/purchases";

/** GET /api/tax-report?year=2026: what was sold that year, the coins bought first going first. */
export const GET = withUser(async (user, request: NextRequest) =>
  NextResponse.json({ data: await readTaxReport(user.id, readYear(request.nextUrl.searchParams)) })
);
