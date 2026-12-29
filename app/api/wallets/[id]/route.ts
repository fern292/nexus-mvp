import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { setAutoRewards } from "@/lib/auto-rewards";
import { setAutoSwaps } from "@/lib/auto-swaps";
import { takeSnapshot } from "@/lib/portfolio";
import { removeWallet } from "@/lib/tracking";

/**
 * PATCH /api/wallets/[id]: write down staking rewards or swaps by themselves. Body: { addsRewards? }
 * or { writesSwaps? }
 */
export const PATCH = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { addsRewards, writesSwaps } = await readJson(request);
    const { id } = await params;
    if (typeof addsRewards === "boolean") await setAutoRewards(user.id, id, addsRewards);
    else if (typeof writesSwaps === "boolean") await setAutoSwaps(user.id, id, writesSwaps);
    else throw new ApiError(400, "Say on or off");
    return NextResponse.json({ success: true });
  }
);

/**
 * DELETE /api/wallets/[id]: stop following a wallet. With ?portfolioId= it only leaves that
 * portfolio, unless it is in no other one.
 */
export const DELETE = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const portfolioId = request.nextUrl.searchParams.get("portfolioId") ?? undefined;
    await removeWallet(user.id, (await params).id, portfolioId);
    await takeSnapshot(user.id);
    return NextResponse.json({ success: true });
  }
);
