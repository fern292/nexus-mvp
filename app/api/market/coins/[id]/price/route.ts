import { NextRequest, NextResponse } from "next/server";
import { isCoinKey } from "@/lib/networks";
import { withUser } from "@/lib/api";
import { DOLLARS, readCurrency } from "@/lib/currency";
import { getDailyRates } from "@/lib/daily-rates";
import { findCoin, priceKey } from "@/lib/market";
import { getPricesOn } from "@/lib/prices";
import { parseDay } from "@/lib/purchases";
import { logError } from "@/lib/log";

/** GET /api/market/coins/:id/price?day=2026-03-14: what it cost around noon. Null when unknown.
 * With &currency=EUR also how many euros a dollar was that day, null when unknown. */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const day = parseDay(request.nextUrl.searchParams.get("day"));
    const { id } = await params;
    // A token that is about to be added isn't on the list or in a portfolio yet.
    const key = isCoinKey(id) ? id : priceKey(await findCoin(user.id, id));
    const currency = readCurrency(request.nextUrl.searchParams.get("currency") ?? undefined);
    const rates = getDailyRates(currency);
    let usd: number | null = null;
    try {
      usd = (await getPricesOn([key], day)).get(key) ?? null;
    } catch (err) {
      logError("[prices] Past price failed:", err);
    }
    if (currency === DOLLARS.code) return NextResponse.json({ data: { usd } });
    const perUsd = (await rates)?.on(day.toISOString().slice(0, 10)) ?? null;
    return NextResponse.json({ data: { usd, perUsd } });
  }
);
