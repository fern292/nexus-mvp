import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import type { HeldCost } from "@/lib/buy-more";
import { readHeldCoins } from "@/lib/held-coins";
import { measurePosition } from "@/lib/position";
import { groupPurchases } from "@/lib/purchases";

/** GET /api/buy-more: your coins, and what they cost you on average so far. */
export const GET = withUser(async (user) => {
  const [held, trades] = await Promise.all([readHeldCoins(user.id), groupPurchases(user.id)]);
  const data = held.map((own): HeldCost => {
    const position = measurePosition(trades.get(own.coin.contract) ?? [], own.amount, own.priceUsd);
    const averageUsd = position?.averageUsd ?? null;
    if (!position || averageUsd === null) return { ...own, known: 0, costUsd: 0, averageUsd: null };
    const { costUsd, unexplained } = position;
    return { ...own, known: own.amount - unexplained, costUsd, averageUsd };
  });
  return NextResponse.json({ data });
});
