import { NextRequest, NextResponse } from "next/server";
import {
  MAX_ALERTS,
  parseCurrency,
  parseFeeNetwork,
  parseThreshold,
  parseType,
} from "@/lib/alert-input";
import { type AlertType, isAboutCost, isAboutFee, isAboutToken, readWait } from "@/lib/alert-text";
import { ApiError, readJson, withUser } from "@/lib/api";
import { readAverageCosts } from "@/lib/average-cost";
import { findCurrency } from "@/lib/exchange-rates";
import { feeUsd } from "@/lib/fee-alerts";
import { findToken } from "@/lib/find-token";
import { storedFees } from "@/lib/network-fees";
import { getPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";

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
  condition: true,
} as const;

/** What an alert keeps to itself, less whose taxes it is about. */
const toAlert = <T extends { type: AlertType; condition: unknown }>({
  condition,
  ...alert
}: T) => ({
  ...alert,
  wait:
    alert.type === "LONG_TERM" ? readWait((condition as { wait?: unknown } | null)?.wait) : null,
});

/** GET /api/alerts: list the current user's alerts, with what their tokens cost now. */
export const GET = withUser(async (user) => {
  const alerts = await prisma.alert.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select,
  });
  const contracts = alerts.flatMap((a) => (isAboutFee(a.type) ? [] : (a.contract ?? [])));
  let prices: PriceMap = new Map();
  try {
    if (contracts.length > 0) prices = await getPrices(contracts);
  } catch (err) {
    logError("[alerts] Prices failed:", err);
  }
  const averageCost = await readAverageCosts(
    alerts.filter((a) => isAboutCost(a.type)).map(({ contract }) => ({ userId: user.id, contract }))
  );
  const fees = alerts.some((a) => isAboutFee(a.type)) ? await storedFees() : null;
  const feeOn = (name: string | null) => feeUsd(fees?.data.find((f) => f.name === name));
  return NextResponse.json({
    data: await Promise.all(
      alerts.map(async (a) => ({
        ...toAlert(a),
        // For one about a fee, what sending costs.
        priceUsd: isAboutFee(a.type) ? feeOn(a.name) : (prices.get(a.contract ?? "")?.usd ?? null),
        paidUsd: isAboutCost(a.type)
          ? averageCost({ userId: user.id, contract: a.contract })
          : null,
        perUsd: (await findCurrency(a.currency))?.perUsd ?? null,
      }))
    ),
  });
});

/**
 * POST /api/alerts: create an alert. Body: { type, contract?, threshold?, currency?, wait? }, with the
 * contract as GET /api/tokens gives it, or one of FEE_NETWORKS, and for LONG_TERM one of WAITS. The token doesn't have to be in a portfolio.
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
  } else if (isAboutFee(type)) token = parseFeeNetwork(body.contract);

  if ((await prisma.alert.count({ where: { userId: user.id } })) >= MAX_ALERTS) {
    throw new ApiError(400, `You can have up to ${MAX_ALERTS} alerts`);
  }

  const alert = await prisma.alert.create({
    data: {
      userId: user.id,
      type,
      ...token,
      threshold,
      currency,
      ...(type === "LONG_TERM" && { condition: { wait: readWait(body.wait) } }),
    },
    select,
  });
  return NextResponse.json({ data: toAlert(alert) }, { status: 201 });
});
