import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { listFrench, listLots, listPooled, listSellable } from "@/lib/sellable";
import { isLotMethod, readMethod } from "@/lib/tax-report";

/**
 * GET /api/what-if: what could be sold now, with what each part of it had cost, for US taxes. With
 * &method=germany it goes by the rules of that country and in its own money, as with those of any
 * other in TAX_METHODS. Where the average cost counts, it is what selling each part would do.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const method = readMethod(request.nextUrl.searchParams.get("method"));
  const data = await (method === "first"
    ? listSellable(user.id)
    : isLotMethod(method)
      ? listLots(user.id, method)
      : method === "france"
        ? listFrench(user.id)
        : listPooled(user.id, method));
  return NextResponse.json({ data });
});
