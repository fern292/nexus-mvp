import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { listLots, listPooled, listSellable } from "@/lib/sellable";
import { isLotMethod, readMethod } from "@/lib/tax-report";

/**
 * GET /api/what-if: what could be sold now, with what each part of it had cost. With &method=uk or
 * &method=average it is what selling would do in the United Kingdom or Canada, in their own money, and
 * with &method=germany or &method=australia what could be sold there, in theirs.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const method = readMethod(request.nextUrl.searchParams.get("method"));
  const data = await (method === "first"
    ? listSellable(user.id)
    : isLotMethod(method)
      ? listLots(user.id, method)
      : listPooled(user.id, method));
  return NextResponse.json({ data });
});
