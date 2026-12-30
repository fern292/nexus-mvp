import type { Alert } from "@prisma/client";
import { type Currency, DOLLARS } from "@/lib/currency";
import { findCurrency } from "@/lib/exchange-rates";
import { formatUsd } from "@/lib/format";
import { notify } from "@/lib/notify";
import { logError } from "@/lib/log";
import { getPrices, getYearRange, type Price, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { type AlertType, isAboutCost, isAboutYear } from "@/lib/alert-text";
import { readAverageCosts } from "@/lib/average-cost";

export const DEFAULT_PERCENT = 10;
/** The way back that makes an alert ready again, so one on the edge doesn't fire all day. */
export const BACK = 0.9;
/** How far a coin has to go back from its highest or lowest price for the same, in percent. */
const YEAR_BACK = 5;
/** How many coins to ask for a year of prices at the same time. */
const YEARS_AT_ONCE = 5;

type YearRange = { high: number; low: number };

export interface Evaluation {
  /** Null when there is no price to judge by. */
  met: boolean | null;
  /** Not met, but too near for the alert to be ready again. */
  isNear?: boolean;
  title?: string;
  message?: string;
}

/** Decide whether a price alert's condition holds right now. */
export function evaluateAlert(
  alert: {
    type: AlertType;
    threshold: number | null;
    assetName: string;
    /** What it is in, at today's rate. Null when there is no rate. */
    currency?: Currency | null;
  },
  price: Price | undefined,
  year?: YearRange | null,
  /** What one cost its owner on average. Null when nobody knows. */
  paidUsd?: number | null
): Evaluation {
  const { type, threshold, assetName, currency = DOLLARS } = alert;
  if (!price || !currency) return { met: null };
  const now = formatUsd(price.usd, currency);

  if (type === "PRICE_ABOVE" || type === "PRICE_BELOW") {
    if (threshold === null) return { met: null };
    const above = type === "PRICE_ABOVE";
    const cost = price.usd * currency.perUsd;
    const met = above ? cost >= threshold : cost <= threshold;
    if (!met) return { met };
    const word = above ? "above" : "below";
    const limit = formatUsd(threshold, { code: currency.code, perUsd: 1 });
    return {
      met,
      title: `${assetName} is ${word} ${limit}`,
      message: `${assetName} is at ${now}. Your alert was set for ${word} ${limit}.`,
    };
  }

  if (type === "VALUE_DROP" || type === "VALUE_RISE") {
    if (price.change24h === null) return { met: null };
    const isDrop = type === "VALUE_DROP";
    const wanted = threshold ?? DEFAULT_PERCENT;
    const moved = isDrop ? -price.change24h : price.change24h;
    if (moved < wanted) return { met: false, isNear: moved > wanted * BACK };
    const percent = moved.toFixed(1);
    return {
      met: true,
      title: `${assetName} ${isDrop ? "dropped" : "rose"} ${percent}%`,
      message: `${assetName} ${isDrop ? "fell" : "rose"} ${percent}% in 24 hours and is now at ${now}.`,
    };
  }

  if (isAboutCost(type)) {
    // Without a purchase there is nothing to be above or below.
    if (!paidUsd) return { met: false };
    const isUp = type === "COST_ABOVE";
    const wanted = threshold ?? DEFAULT_PERCENT;
    const change = (price.usd / paidUsd - 1) * 100;
    const moved = isUp ? change : -change;
    if (moved < wanted) return { met: false, isNear: moved > wanted * BACK };
    const away = `${moved.toFixed(1)}% ${isUp ? "above" : "below"} what you paid`;
    return {
      met: true,
      title: `${assetName} is ${away}`,
      message: `${assetName} is at ${now}, ${away} on average.`,
    };
  }

  if (isAboutYear(type)) {
    if (!year) return { met: null };
    const isHigh = type === "YEAR_HIGH";
    const limit = isHigh ? year.high : year.low;
    const away = ((isHigh ? limit - price.usd : price.usd - limit) / limit) * 100;
    if (away >= 0) return { met: false, isNear: away < YEAR_BACK };
    const word = isHigh ? "highest" : "lowest";
    return {
      met: true,
      title: `${assetName} is at its ${word} price in a year`,
      message: `${assetName} is at ${now}. In the year before, its ${word} price was ${formatUsd(limit, currency)}.`,
    };
  }

  return { met: null };
}

/** A year of prices for each of these coins. One that can't be read is left out. */
async function readYears(contracts: string[]): Promise<Map<string, YearRange>> {
  const waiting = [...new Set(contracts)];
  const years = new Map<string, YearRange>();
  const worker = async () => {
    for (let contract = waiting.pop(); contract; contract = waiting.pop()) {
      try {
        const year = await getYearRange(contract);
        if (year) years.set(contract, year);
      } catch (err) {
        logError("[alerts] A year of prices failed:", err);
      }
    }
  };
  await Promise.all(Array.from({ length: YEARS_AT_ONCE }, worker));
  return years;
}

export interface CheckResult {
  checked: number;
  triggered: Array<{ alertId: string; message: string }>;
  /** Alerts that couldn't be judged because a price was missing. */
  unknown: number;
}

/** Tell about an alert whose condition became true, and make it ready again when it no longer is. */
export async function settle(
  alert: Pick<Alert, "id" | "userId" | "armed">,
  evaluation: Evaluation,
  result: CheckResult,
  notice: { isPublic?: boolean; path?: string }
): Promise<void> {
  if (evaluation.met === null) {
    result.unknown++;
    return;
  }
  if (!evaluation.met) {
    if (!alert.armed && !evaluation.isNear) {
      await prisma.alert.update({ where: { id: alert.id }, data: { armed: true } });
    }
    return;
  }

  // Only the run that disarms the alert sends it, even when two runs overlap.
  const claim = await prisma.alert.updateMany({
    where: { id: alert.id, armed: true, isActive: true },
    data: { armed: false, triggeredAt: new Date() },
  });
  if (claim.count === 0) return;

  const title = evaluation.title!;
  const message = evaluation.message!;
  await notify({ userId: alert.userId, alertId: alert.id, title, message, ...notice });
  result.triggered.push({ alertId: alert.id, message });
}

/**
 * Check active price alerts, for one user or for everyone. An alert fires once when its
 * condition becomes true, and is ready again after the condition has stopped being true.
 */
export async function checkAlerts(userId?: string): Promise<CheckResult> {
  const alerts = await prisma.alert.findMany({
    where: {
      isActive: true,
      type: { notIn: ["NEW_ASSET", "COINS_LEFT", "FEE_BELOW"] },
      contract: { not: null },
      ...(userId ? { userId } : {}),
    },
  });

  const result: CheckResult = { checked: alerts.length, triggered: [], unknown: 0 };
  if (alerts.length === 0) return result;

  const codes = [...new Set(alerts.map((a) => a.currency))];
  const [prices, years, currencies, averageCost]: [
    PriceMap,
    Map<string, YearRange>,
    Map<string | null, Currency | null>,
    Awaited<ReturnType<typeof readAverageCosts>>,
  ] = await Promise.all([
    getPrices(alerts.map((a) => a.contract!)),
    readYears(alerts.filter((a) => isAboutYear(a.type)).map((a) => a.contract!)),
    Promise.all(codes.map(async (code) => [code, await findCurrency(code)] as const)).then(
      (found) => new Map(found)
    ),
    readAverageCosts(alerts.filter((a) => isAboutCost(a.type))),
  ]);

  for (const alert of alerts) {
    const contract = alert.contract!;
    const evaluation = evaluateAlert(
      {
        type: alert.type,
        threshold: alert.threshold === null ? null : Number(alert.threshold),
        assetName: alert.name || alert.symbol || contract,
        currency: currencies.get(alert.currency) ?? null,
      },
      prices.get(contract),
      years.get(contract),
      averageCost(alert)
    );

    // What someone paid is their own business, so a locked phone only shows that if they want it to.
    await settle(alert, evaluation, result, { isPublic: !isAboutCost(alert.type) });
  }

  return result;
}

/** Fire a user's "new asset" alerts after a sync found tokens that weren't there before. */
export async function notifyNewAssets(userId: string, assets: string[]): Promise<void> {
  const alerts = await prisma.alert.findMany({
    where: { userId, type: "NEW_ASSET", isActive: true },
  });
  if (alerts.length === 0) return;

  const title = assets.length === 1 ? "New token in your wallet" : "New tokens in your wallet";
  const shown = assets.slice(0, 5).join(", ");
  const message = `${shown}${assets.length > 5 ? ` and ${assets.length - 5} more` : ""} arrived.`;

  for (const alert of alerts) {
    await prisma.alert.update({ where: { id: alert.id }, data: { triggeredAt: new Date() } });
    await notify({
      userId,
      alertId: alert.id,
      title,
      message,
    });
  }
}
