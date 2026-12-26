import { formatUsd } from "@/lib/format";
import { notify, type NotificationChannel } from "@/lib/notify";
import { fetchPrices, type Price, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";

export type AlertType = "PRICE_ABOVE" | "PRICE_BELOW" | "NEW_ASSET" | "VALUE_DROP";

export const DEFAULT_DROP_PERCENT = 10;

export interface Evaluation {
  /** Null when there is no price to judge by. */
  met: boolean | null;
  title?: string;
  message?: string;
}

/** Decide whether a price alert's condition holds right now. */
export function evaluateAlert(
  alert: { type: AlertType; threshold: number | null; assetName: string },
  price: Price | undefined
): Evaluation {
  if (!price) return { met: null };
  const { type, threshold, assetName } = alert;
  const now = formatUsd(price.usd);

  if (type === "PRICE_ABOVE" || type === "PRICE_BELOW") {
    if (threshold === null) return { met: null };
    const above = type === "PRICE_ABOVE";
    const met = above ? price.usd >= threshold : price.usd <= threshold;
    if (!met) return { met };
    const word = above ? "above" : "below";
    const limit = formatUsd(threshold);
    return {
      met,
      title: `${assetName} is ${word} ${limit}`,
      message: `${assetName} is at ${now}. Your alert was set for ${word} ${limit}.`,
    };
  }

  if (type === "VALUE_DROP") {
    if (price.change24h === null) return { met: null };
    if (price.change24h > -(threshold ?? DEFAULT_DROP_PERCENT)) return { met: false };
    const drop = Math.abs(price.change24h).toFixed(1);
    return {
      met: true,
      title: `${assetName} dropped ${drop}%`,
      message: `${assetName} fell ${drop}% in 24 hours and is now at ${now}.`,
    };
  }

  return { met: null };
}

export interface CheckResult {
  checked: number;
  triggered: Array<{ alertId: string; message: string }>;
  /** Alerts that couldn't be judged because a price was missing. */
  unknown: number;
}

/**
 * Check active price alerts, for one user or for everyone. An alert fires once when its
 * condition becomes true, and is ready again after the condition has stopped being true.
 */
export async function checkAlerts(userId?: string): Promise<CheckResult> {
  const alerts = await prisma.alert.findMany({
    where: {
      isActive: true,
      type: { not: "NEW_ASSET" },
      assetId: { not: null },
      ...(userId ? { userId } : { user: { isDemo: false } }),
    },
    include: {
      asset: { select: { contract: true, symbol: true, name: true } },
      user: { select: { isDemo: true } },
    },
  });

  const result: CheckResult = { checked: alerts.length, triggered: [], unknown: 0 };
  if (alerts.length === 0) return result;

  const prices: PriceMap = await fetchPrices(
    alerts.map((a) => a.asset!.contract),
    alerts[0].user.isDemo
  );

  for (const alert of alerts) {
    const asset = alert.asset!;
    const evaluation = evaluateAlert(
      {
        type: alert.type,
        threshold: alert.threshold === null ? null : Number(alert.threshold),
        assetName: asset.name || asset.symbol || asset.contract,
      },
      prices.get(asset.contract)
    );

    if (evaluation.met === null) {
      result.unknown++;
      continue;
    }
    if (!evaluation.met) {
      if (!alert.armed) {
        await prisma.alert.update({ where: { id: alert.id }, data: { armed: true } });
      }
      continue;
    }

    // Only the run that disarms the alert sends it, even when two runs overlap.
    const claim = await prisma.alert.updateMany({
      where: { id: alert.id, armed: true, isActive: true },
      data: { armed: false, triggeredAt: new Date() },
    });
    if (claim.count === 0) continue;

    await notify({
      userId: alert.userId,
      alertId: alert.id,
      channel: alert.channel as NotificationChannel,
      title: evaluation.title!,
      message: evaluation.message!,
    });
    result.triggered.push({ alertId: alert.id, message: evaluation.message! });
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
      channel: alert.channel as NotificationChannel,
      title,
      message,
    });
  }
}
