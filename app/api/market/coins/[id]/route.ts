import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { findCoin, readHeld } from "@/lib/market";
import { listPurchases } from "@/lib/purchases";

/** GET /api/market/coins/:id: one coin's numbers, how much of it this person has, and what they paid. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(user.id, (await params).id);
    const [held, purchases] = await Promise.all([
      readHeld(user.id, coin.contract, coin.price),
      listPurchases(user.id, coin.contract),
    ]);
    return NextResponse.json({ data: { coin, held, purchases } });
  }
);
