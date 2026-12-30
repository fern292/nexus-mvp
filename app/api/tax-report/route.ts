import { NextRequest, NextResponse } from "next/server";
import { readYear, withUser } from "@/lib/api";
import { readCurrency } from "@/lib/currency";
import { readTaxReport } from "@/lib/purchases";
import { readMethod } from "@/lib/tax-report";

/**
 * GET /api/tax-report?year=2026: what was sold that year, the coins bought first going first. With
 * &method=average each costs the average of all, and &method=uk goes by the UK's rules and tax year, as &method=germany and
 * &method=australia do for those. &currency=CAD has it in Canadian dollars, at the
 * rate of each day.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const method = readMethod(params.get("method"));
  const currency = readCurrency(params.get("currency") ?? undefined);
  const data = await readTaxReport(user.id, readYear(params), method, currency);
  return NextResponse.json({ data });
});
