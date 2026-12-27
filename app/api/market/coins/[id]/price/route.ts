import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { findCoin, priceKey } from "@/lib/market";
import { getPricesOn } from "@/lib/prices";
import { parseDay } from "@/lib/purchases";

const isToken = (id: string) => /^(native|0x[0-9a-f]{40}|coingecko:[a-z0-9._-]+)$/.test(id);

/** GET /api/market/coins/:id/price?day=2026-03-14: what it cost around noon. Null when unknown. */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const day = parseDay(request.nextUrl.searchParams.get("day"));
    const { id } = await params;
    // A token that is about to be added isn't on the list or in a portfolio yet.
    const key = isToken(id) ? id : priceKey(await findCoin(user.id, id));
    let usd: number | null = null;
    try {
      usd = (await getPricesOn([key], day)).get(key) ?? null;
    } catch (err) {
      console.error("[prices] Past price failed:", err instanceof Error ? err.message : err);
    }
    return NextResponse.json({ data: { usd } });
  }
);
