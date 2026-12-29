import { NextRequest, NextResponse } from "next/server";
import { parseCurrency, parseThreshold, parseType } from "@/lib/alert-input";
import { isAboutCost, isAboutToken } from "@/lib/alert-text";
import { ApiError, readJson, withUser } from "@/lib/api";
import { readAverageCosts } from "@/lib/average-cost";
import { findCurrency } from "@/lib/exchange-rates";
import { findToken } from "@/lib/find-token";
import { getPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";

const MAX_ALERTS = 50;

const select = {
  id: true,
  type: true,
  contract: true,
  name: true,
  symbol: true,
  threshold: true,
  currency: true,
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
    if (contracts.length > 0) prices = await getPrices(contracts);
  } catch (err) {
    logError("[alerts] Prices failed:", err);
  }
  const averageCost = await readAverageCosts(
    alerts.filter((a) => isAboutCost(a.type)).map(({ contract }) => ({ userId: user.id, contract }))
  );
  return NextResponse.json({
    data: await Promise.all(
      alerts.map(async (a) => ({
        ...a,
        priceUsd: prices.get(a.contract ?? "")?.usd ?? null,
        paidUsd: isAboutCost(a.type)
          ? averageCost({ userId: user.id, contract: a.contract })
          : null,
        perUsd: (await findCurrency(a.currency))?.perUsd ?? null,
      }))
    ),
  });
});

/**
 * POST /api/alerts: create an alert. Body: { type, contract?, threshold?, currency? }, with the
 * contract as GET /api/tokens gives it. The token doesn't have to be in a portfolio.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const type = parseType(body.type);
  const threshold = parseThreshold(body.threshold, type);
  const currency = parseCurrency(body.currency, type);

  let token = {};
  if (isAboutToken(type)) {
    if (typeof body.contract !== "string" || !body.contract)
      throw new ApiError(400, "Pick a token");
    const { contract, name, symbol } = await findToken(body.contract);
    token = { contract, name, symbol };
  }

  if ((await prisma.alert.count({ where: { userId: user.id } })) >= MAX_ALERTS) {
    throw new ApiError(400, `You can have up to ${MAX_ALERTS} alerts`);
  }

  const alert = await prisma.alert.create({
    data: { userId: user.id, type, ...token, threshold, currency },
    select,
  });
  return NextResponse.json({ data: alert }, { status: 201 });
});
