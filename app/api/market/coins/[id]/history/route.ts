import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { isRange } from "@/lib/history";
import { findCoin } from "@/lib/market";
import { getHistory } from "@/lib/prices";
import { COIN_PREFIX } from "@/lib/tokens";

/** GET /api/market/coins/:id/history: a coin's price over time. Query: range */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const asked = request.nextUrl.searchParams.get("range");
    const range = isRange(asked) ? asked : "1W";
    const { id, contract, price } = await findCoin(user.id, (await params).id);
    let points;
    try {
      points = await getHistory(id ? `${COIN_PREFIX}${id}` : contract, range);
    } catch (err) {
      console.error("[prices] History failed:", err instanceof Error ? err.message : err);
      throw new ApiError(502, "The price history can't be read just now. Try again in a minute.");
    }
    // So that the line ends at the price above it.
    if (price !== null && points.length > 0) points.push({ at: new Date(), usd: price });
    return NextResponse.json({ range, points });
  }
);
