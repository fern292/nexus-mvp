import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { isRange } from "@/lib/history";
import { findCoin, priceKey } from "@/lib/market";
import { getHistory } from "@/lib/prices";

/** GET /api/market/coins/:id/history: a coin's price over time. Query: range */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const asked = request.nextUrl.searchParams.get("range");
    const range = isRange(asked) ? asked : "1W";
    const coin = await findCoin(user.id, (await params).id);
    let points;
    try {
      points = await getHistory(priceKey(coin), range);
    } catch (err) {
      console.error("[prices] History failed:", err instanceof Error ? err.message : err);
      throw new ApiError(502, "The price history can't be read just now. Try again in a minute.");
    }
    // So that the line ends at the price above it.
    if (coin.price !== null && points.length > 0) {
      points.push({ at: new Date(), usd: coin.price });
    }
    return NextResponse.json({ range, points });
  }
);
