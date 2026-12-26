import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { toAmount } from "@/lib/format";
import { takeSnapshot } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { parseAmount, removeTypedToken } from "@/lib/tracking";

type Context = { params: Promise<{ id: string; tokenId: string }> };

/** Only finds tokens typed in by hand. What a wallet holds isn't up to us. */
async function findTyped(userId: string, params: Context["params"]) {
  const { id, tokenId } = await params;
  const asset = await prisma.asset.findFirst({
    where: { id: tokenId, portfolio: { id, userId } },
  });
  if (!asset) throw new ApiError(404, "Token not found");
  return asset;
}

/** PUT /api/portfolios/[id]/tokens/[tokenId]: Body: { amount } */
export const PUT = withUser(async (user, request: NextRequest, { params }: Context) => {
  const asset = await findTyped(user.id, params);
  const balance = parseAmount((await readJson(request)).amount, asset.decimals);
  await prisma.asset.update({
    where: { id: asset.id },
    data: {
      balance,
      valueUsd: asset.priceUsd === null ? null : toAmount(balance, asset.decimals) * asset.priceUsd,
      ...(balance === asset.balance ? {} : { lastUpdated: new Date() }),
    },
  });
  await takeSnapshot(user.id);
  return NextResponse.json({ success: true });
});

/** DELETE /api/portfolios/[id]/tokens/[tokenId] */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  const asset = await findTyped(user.id, params);
  await removeTypedToken(user.id, asset.id);
  await takeSnapshot(user.id);
  return NextResponse.json({ success: true });
});
