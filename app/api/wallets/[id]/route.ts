import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { takeSnapshot } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";

/** DELETE /api/wallets/[id]: stop following a wallet. Alerts on its tokens go with it. */
export const DELETE = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const wallet = await prisma.wallet.findFirst({
      where: { id: (await params).id, userId: user.id },
    });
    if (!wallet) throw new ApiError(404, "Wallet not found");
    if (wallet.isPrimary) throw new ApiError(400, "You can't remove the wallet you sign in with");

    await prisma.$transaction([
      prisma.alert.deleteMany({ where: { userId: user.id, asset: { walletId: wallet.id } } }),
      prisma.wallet.delete({ where: { id: wallet.id } }),
    ]);
    await takeSnapshot(user.id);
    return NextResponse.json({ success: true });
  }
);
