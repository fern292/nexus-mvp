import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { findsEveryToken } from "@/lib/chain";
import { DEMO_SAVINGS } from "@/lib/demo";
import { logError } from "@/lib/log";
import { isEthereumAddress } from "@/lib/networks";
import { exampleFees, readFees } from "@/lib/fees";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

export const maxDuration = 60;

/** GET /api/wallets/[id]/fees: what this wallet paid in network fees. Nothing is saved. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const wallet = await prisma.wallet.findFirst({
      where: { id: (await params).id, userId: user.id },
      include: { sample: { select: { walletId: true } } },
    });
    if (!wallet) throw new ApiError(404, "Wallet not found");
    if (wallet.sample) {
      const data = exampleFees();
      if (wallet.address === DEMO_SAVINGS.address) data.fees = [];
      return NextResponse.json({ data });
    }
    if (!isEthereumAddress(wallet.address)) {
      throw new ApiError(400, "Nexus only finds fees on Ethereum and its networks");
    }
    if (!findsEveryToken()) throw new ApiError(503, "Nexus can't look up fees here yet");
    if (!(await allowAttempt("fees", user.id, { max: 10 }))) {
      throw new ApiError(429, "That's a lot of reading. Wait a minute.");
    }
    try {
      return NextResponse.json({ data: await readFees(wallet.address.toLowerCase()) });
    } catch (err) {
      logError("[fees] Failed:", err);
      throw new ApiError(502, "The fees can't be read just now. Try again in a minute.");
    }
  }
);
