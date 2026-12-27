import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { findCoin, priceKey } from "@/lib/market";
import { getPricesOn } from "@/lib/prices";
import { parseDay } from "@/lib/purchases";

/** GET /api/market/coins/:id/price?day=2026-03-14: what it cost around noon. Null when unknown. */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const day = parseDay(request.nextUrl.searchParams.get("day"));
    const coin = await findCoin(user.id, (await params).id);
    const key = priceKey(coin);
    let usd: number | null = null;
    try {
      usd = (await getPricesOn([key], day)).get(key) ?? null;
    } catch (err) {
      console.error("[prices] Past price failed:", err instanceof Error ? err.message : err);
    }
    return NextResponse.json({ data: { usd } });
  }
);
