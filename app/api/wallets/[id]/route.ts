import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { setAutoRewards } from "@/lib/auto-rewards";
import { takeSnapshot } from "@/lib/portfolio";
import { removeWallet } from "@/lib/tracking";

/** PATCH /api/wallets/[id]: write down staking rewards by themselves. Body: { addsRewards } */
export const PATCH = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { addsRewards } = await readJson(request);
    if (typeof addsRewards !== "boolean") throw new ApiError(400, "Say on or off");
    await setAutoRewards(user.id, (await params).id, addsRewards);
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
