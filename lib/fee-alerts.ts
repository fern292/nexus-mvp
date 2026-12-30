import { type CheckResult, type Evaluation, settle } from "@/lib/alert-checker";
import { findCurrency } from "@/lib/exchange-rates";
import { type NetworkFee, NETWORK_FEES } from "@/lib/fee-list";
import { formatUsd } from "@/lib/format";
import { logError } from "@/lib/log";
import { listFees } from "@/lib/network-fees";
import { prisma } from "@/lib/prisma";

/** How far above its level a fee has to be again for an alert to be ready anew. */
const BACK = 1.25;
/** Fees go up and down all day. Nobody wants to hear about each time. */
const REST_MS = 12 * 60 * 60 * 1000;

/** What sending a network's own coin costs, in dollars. Null when it isn't known. */
export const feeUsd = (fee: NetworkFee | undefined): number | null =>
  fee && fee.coin !== null && fee.price !== null ? fee.coin * fee.price : null;

/** Decide whether sending is as cheap as an alert waits for. */
export function evaluateFee(
  alert: {
    name: string;
    threshold: number;
    currency: { code: string; perUsd: number } | null;
    triggeredAt: Date | null;
  },
  usd: number | null
): Evaluation {
  const { name, threshold, currency, triggeredAt } = alert;
  if (usd === null || !currency) return { met: null };
  const cost = usd * currency.perUsd;
  if (cost > threshold) {
    const isResting = Date.now() - (triggeredAt?.getTime() ?? 0) < REST_MS;
    return { met: false, isNear: isResting || cost < threshold * BACK };
  }
  const now = formatUsd(usd, currency);
  const limit = formatUsd(threshold, { code: currency.code, perUsd: 1 });
  return {
    met: true,
    title: `Sending on ${name} is cheap now`,
    message: `A plain transaction on ${name} costs about ${now}. Your alert was set for ${limit} or less.`,
  };
}

/** Tell people when sending on a network costs as little as they wait for. */
export async function checkFees(userId?: string): Promise<CheckResult> {
  const alerts = await prisma.alert.findMany({
    where: { type: "FEE_BELOW", isActive: true, ...(userId ? { userId } : {}) },
  });
  const result: CheckResult = { checked: alerts.length, triggered: [], unknown: 0 };
  if (alerts.length === 0) return result;
  try {
    const fees = new Map((await listFees()).data.map((f) => [f.name, f]));
    for (const alert of alerts) {
      const name = alert.name ?? "";
      const evaluation = evaluateFee(
        {
          name,
          threshold: Number(alert.threshold),
          currency: await findCurrency(alert.currency),
          triggeredAt: alert.triggeredAt,
        },
        feeUsd(fees.get(name))
      );
      await settle(alert, evaluation, result, { isPublic: true, path: NETWORK_FEES });
    }
  } catch (err) {
    logError("[alerts] Fees failed:", err);
    result.unknown = alerts.length;
  }
  return result;
}
