import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { findCoin, readHeld } from "@/lib/market";

/** GET /api/market/coins/:id: one coin's numbers, and how much of it this person has. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(user.id, (await params).id);
    return NextResponse.json({
      data: { coin, held: await readHeld(user.id, coin.contract, coin.price) },
    });
  }
);
