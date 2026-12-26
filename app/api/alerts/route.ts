import { NextRequest, NextResponse } from "next/server";
import { parseChannel, parseThreshold, parseType } from "@/lib/alert-input";
import { ApiError, readJson, withUser } from "@/lib/api";
import { findToken } from "@/lib/find-token";
import { fetchPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";

const MAX_ALERTS = 50;

const select = {
  id: true,
  type: true,
  contract: true,
  name: true,
  symbol: true,
  threshold: true,
  channel: true,
  isActive: true,
  armed: true,
  triggeredAt: true,
} as const;

/** GET /api/alerts: list the current user's alerts, with what their tokens cost now. */
export const GET = withUser(async (user) => {
  const alerts = await prisma.alert.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select,
  });
  const contracts = alerts.flatMap((a) => a.contract ?? []);
  let prices: PriceMap = new Map();
  try {
    if (contracts.length > 0) prices = await fetchPrices(contracts, user.isDemo);
  } catch (err) {
    console.error("[alerts] Prices failed:", err instanceof Error ? err.message : err);
  }
  return NextResponse.json({
    data: alerts.map((a) => ({ ...a, priceUsd: prices.get(a.contract ?? "")?.usd ?? null })),
  });
});

/**
 * POST /api/alerts: create an alert. Body: { type, contract?, threshold?, channel? }, with the
 * contract as GET /api/tokens gives it. The token doesn't have to be in a portfolio.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const type = parseType(body.type);
  const threshold = parseThreshold(body.threshold, type);
  const channel = parseChannel(body.channel ?? "INAPP");

  let token = {};
  if (type !== "NEW_ASSET") {
    if (typeof body.contract !== "string" || !body.contract)
      throw new ApiError(400, "Pick a token");
    const { contract, name, symbol } = await findToken(body.contract, user.isDemo);
    token = { contract, name, symbol };
  }

  if ((await prisma.alert.count({ where: { userId: user.id } })) >= MAX_ALERTS) {
    throw new ApiError(400, `You can have up to ${MAX_ALERTS} alerts`);
  }

  const alert = await prisma.alert.create({
    data: { userId: user.id, type, ...token, threshold, channel },
    select,
  });
  return NextResponse.json({ data: alert }, { status: 201 });
});
