import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { findsEveryToken } from "@/lib/chain";
import { DEMO_SAVINGS } from "@/lib/demo";
import { logError } from "@/lib/log";
import { isEthereumAddress } from "@/lib/networks";
import { examplePermissions, readPermissions, type Permissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

export const maxDuration = 60;

/** GET /api/wallets/[id]/permissions: who may take coins out of this wallet. Nothing is saved. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const wallet = await prisma.wallet.findFirst({
      where: { id: (await params).id, userId: user.id },
      include: {
        sample: { select: { walletId: true } },
        assets: {
          where: { balance: { not: "0" } },
          select: { contract: true, chainId: true, lentOn: true, balance: true, valueUsd: true },
        },
      },
    });
    if (!wallet) throw new ApiError(404, "Wallet not found");
    if (wallet.sample) {
      const none: Permissions = { permissions: [], since: null, unread: [], isExample: true };
      const isSavings = wallet.address === DEMO_SAVINGS.address;
      return NextResponse.json({ data: isSavings ? none : examplePermissions(wallet.assets) });
    }
    if (!isEthereumAddress(wallet.address)) {
      throw new ApiError(400, "Only wallets on Ethereum and its networks have permissions");
    }
    if (!findsEveryToken()) throw new ApiError(503, "Folioheron can't read permissions here yet");
    if (!(await allowAttempt("permissions", user.id, { max: 10 }))) {
      throw new ApiError(429, "That's a lot of reading. Wait a minute.");
    }
    try {
      const data = await readPermissions(wallet.address.toLowerCase(), wallet.assets);
      return NextResponse.json({ data });
    } catch (err) {
      logError("[permissions] Failed:", err);
      throw new ApiError(502, "The permissions can't be read just now. Try again in a minute.");
    }
  }
);
