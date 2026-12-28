import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { readValueHistory } from "@/lib/value-history";

/** GET /api/wallets/[id]/value?range=1M: what one wallet was worth, as /api/dashboard/history */
export const GET = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const wallet = await prisma.wallet.findFirst({
      where: { id: (await params).id, userId: user.id },
      select: { id: true },
    });
    if (!wallet) throw new ApiError(404, "Wallet not found");
    const history = await readValueHistory(
      (since, take) =>
        prisma.walletValue.findMany({
          where: { walletId: wallet.id, ...(since && { createdAt: { gt: since } }) },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true, totalUsd: true },
          take,
        }),
      request.nextUrl.searchParams.get("range")
    );
    return NextResponse.json(history);
  }
);
