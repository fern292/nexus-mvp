import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { findCoin, readHeld } from "@/lib/market";
import { readNote } from "@/lib/notes";
import { listPurchases } from "@/lib/purchases";

/** GET /api/market/coins/:id: one coin's numbers, how much of it this person has, what they paid, and their note. */
export const GET = withVisitor(
  async (userId, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(userId, (await params).id);
    if (!userId) {
      return NextResponse.json({
        data: { coin, held: null, purchases: [], note: null, sellWhen: null, remindAt: null },
      });
    }
    const [held, purchases, note] = await Promise.all([
      readHeld(userId, coin.contract, coin.price),
      listPurchases(userId, coin.contract),
      readNote(userId, coin.contract),
    ]);
    return NextResponse.json({
      data: {
        coin,
        held,
        purchases,
        note: note?.text ?? null,
        sellWhen: note?.sellWhen ?? null,
        remindAt: note?.remindAt ?? null,
      },
    });
  }
);
