import { NextRequest, NextResponse } from "next/server";
import { parseChannel, parseThreshold, parseType } from "@/lib/alert-input";
import { ApiError, readJson, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";

const MAX_ALERTS = 50;

const include = {
  asset: { select: { id: true, name: true, symbol: true, contract: true, priceUsd: true } },
} as const;

/** GET /api/alerts: list the current user's alerts. */
export const GET = withUser(async (user) => {
  const alerts = await prisma.alert.findMany({
    where: { userId: user.id },
    include,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: alerts });
});

/** POST /api/alerts: create an alert. Body: { type, assetId?, threshold?, channel? } */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const type = parseType(body.type);
  const threshold = parseThreshold(body.threshold, type);
  const channel = parseChannel(body.channel ?? "INAPP");

  let assetId: string | null = null;
  if (type !== "NEW_ASSET") {
    if (typeof body.assetId !== "string" || !body.assetId) throw new ApiError(400, "Pick a token");
    const asset = await prisma.asset.findFirst({
      where: { AND: [assetsIn({ userId: user.id })], id: body.assetId },
      select: { id: true },
    });
    if (!asset) throw new ApiError(404, "That token isn't in your portfolios");
    assetId = asset.id;
  }

  if ((await prisma.alert.count({ where: { userId: user.id } })) >= MAX_ALERTS) {
    throw new ApiError(400, `You can have up to ${MAX_ALERTS} alerts`);
  }

  const alert = await prisma.alert.create({
    data: { userId: user.id, type, assetId, threshold, channel },
    include,
  });
  return NextResponse.json({ data: alert }, { status: 201 });
});
