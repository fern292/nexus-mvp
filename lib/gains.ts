import { toAmount } from "@/lib/format";
import { measurePosition, type Purchase } from "@/lib/position";
import { prisma } from "@/lib/prisma";
import { groupPurchases } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";

interface Held {
  contract: string;
  balance: string;
  decimals: number;
  priceUsd: number | null;
}

/** What a holding cost and did since. Null when no purchase says what it cost. */
export interface Gain {
  costUsd: number;
  gainUsd: number;
  /** Null for coins that cost nothing. */
  gainPercent: number | null;
}

/**
 * How each holding did since it was bought. Purchases are about a coin, wherever it is kept, so
 * a holding gets the part of the gain that matches its part of the coins.
 */
export async function readGains(userId: string): Promise<{
  gainOf: (asset: Held) => Gain | null;
  /** What all sales together made, also of coins that are gone. Null when nothing was sold. */
  takenUsd: number | null;
}> {
  const [purchases, assets] = await Promise.all([
    groupPurchases(userId),
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true },
    }),
  ]);
  const held = new Map<string, number>();
  for (const { contract, balance, decimals } of assets) {
    held.set(contract, (held.get(contract) ?? 0) + toAmount(balance, decimals));
  }
  const taken = [...purchases.values()].flatMap((p) => measurePosition(p, 0, null)?.takenUsd ?? []);
  const gainOf = ({ contract, balance, decimals, priceUsd }: Held): Gain | null => {
    const total = held.get(contract) ?? 0;
    const position = measurePosition(purchases.get(contract) ?? NONE, total, priceUsd);
    if (!position || position.gainUsd === null || total === 0) return null;
    const share = toAmount(balance, decimals) / total;
    return {
      costUsd: position.costUsd * share,
      gainUsd: position.gainUsd * share,
      gainPercent: position.gainPercent,
    };
  };
  return { gainOf, takenUsd: taken.length > 0 ? taken.reduce((a, b) => a + b, 0) : null };
}
const NONE: Purchase[] = [];

/** Several holdings together, and how many of their coins that counts. */
export interface TotalGain extends Gain {
  coins: number;
}

export function addUpGains(assets: Held[], gainOf: (asset: Held) => Gain | null): TotalGain | null {
  const counted = new Set<string>();
  let costUsd = 0;
  let gainUsd = 0;
  for (const asset of assets) {
    const gain = gainOf(asset);
    if (!gain) continue;
    counted.add(asset.contract);
    costUsd += gain.costUsd;
    gainUsd += gain.gainUsd;
  }
  if (counted.size === 0) return null;
  return {
    costUsd,
    gainUsd,
    gainPercent: costUsd > 0 ? (gainUsd / costUsd) * 100 : null,
    coins: counted.size,
  };
}
