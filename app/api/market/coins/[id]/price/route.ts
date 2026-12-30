import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { readCurrency } from "@/lib/currency";
import { findCoin, priceKey } from "@/lib/market";
import { isCoinKey } from "@/lib/networks";
import { readDayPrice } from "@/lib/past-price";
import { parseDay } from "@/lib/purchases";

/** GET /api/market/coins/:id/price?day=2026-03-14&currency=EUR: what it cost around noon, in
 * dollars, and how many euros a dollar was that day. Either is null when unknown. */
export const GET = withVisitor(
  async (userId, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const day = parseDay(request.nextUrl.searchParams.get("day")).toISOString().slice(0, 10);
    const { id } = await params;
    // A token that is about to be added isn't on the list or in a portfolio yet.
    const key = userId && isCoinKey(id) ? id : priceKey(await findCoin(userId, id));
    const code = readCurrency(request.nextUrl.searchParams.get("currency") ?? undefined);
    return NextResponse.json({ data: await readDayPrice(key, day, code) });
  }
);
