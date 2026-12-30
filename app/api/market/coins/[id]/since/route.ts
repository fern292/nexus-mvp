import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { readCurrency } from "@/lib/currency";
import { findCoin } from "@/lib/market";
import { readSince } from "@/lib/past-price";
import { parseDay } from "@/lib/purchases";

/** GET /api/market/coins/:id/since?day=2021-01-31&currency=EUR: what it cost then, now and in
 * between. Without an answer, `missing` says what isn't known. */
export const GET = withVisitor(
  async (userId, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const query = request.nextUrl.searchParams;
    const day = parseDay(query.get("day")).toISOString().slice(0, 10);
    const code = readCurrency(query.get("currency") ?? undefined);
    const coin = await findCoin(userId, (await params).id);
    return NextResponse.json({ data: await readSince(coin, day, code) });
  }
);
