import { NextRequest, NextResponse } from "next/server";
import { ApiError, withVisitor } from "@/lib/api";
import { isEvery } from "@/lib/buying-plan";
import { PAST_YEARS } from "@/lib/buying-regularly";
import { readCurrency } from "@/lib/currency";
import { findCoin } from "@/lib/market";
import { readRegular } from "@/lib/past-price";

/** GET /api/market/coins/:id/regular?every=month&years=5&currency=EUR: what buying it for one euro
 * again and again would have made. Without an answer, `missing` says what isn't known. */
export const GET = withVisitor(
  async (userId, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const query = request.nextUrl.searchParams;
    const every = query.get("every");
    if (!isEvery(every)) throw new ApiError(400, "Choose how often");
    const years = PAST_YEARS.find((n) => String(n) === query.get("years"));
    if (!years) throw new ApiError(400, "Choose how many years");
    const code = readCurrency(query.get("currency") ?? undefined);
    const coin = await findCoin(userId, (await params).id);
    return NextResponse.json({ data: await readRegular(coin, { every, years, code }) });
  }
);
