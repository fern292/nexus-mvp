import { ApiError } from "@/lib/api";
import { nameCoins } from "@/lib/coin-names";
import { toAmount } from "@/lib/format";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn, withLock } from "@/lib/scope";
import type { Mix } from "@/lib/target-mix";

const MAX_TARGETS = 200;

/**
 * Everything someone has by coin, next to the mix they want. Coins without a price are left
 * out, and so is what they owe. */
export async function readMix(userId: string): Promise<Mix> {
  await refreshPrices(userId);
  const [assets, targets] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId }), { balance: { not: "0" }, priceUsd: { gt: 0 } }] },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
    }),
    prisma.target.findMany({ where: { userId } }),
  ]);
  const values = new Map(targets.map((t) => [t.contract, 0]));
  for (const { contract, balance, decimals, priceUsd } of assets) {
    values.set(contract, (values.get(contract) ?? 0) + toAmount(balance, decimals) * priceUsd!);
  }
  const wanted = new Map(targets.map((t) => [t.contract, t.percent]));
  const names = await nameCoins(userId, [...values.keys()]);
  const totalUsd = [...values.values()].reduce((sum, usd) => sum + usd, 0);
  return {
    totalUsd,
    coins: [...values]
      .map(([contract, valueUsd]) => ({
        coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
        valueUsd,
        share: totalUsd > 0 ? (valueUsd / totalUsd) * 100 : 0,
        target: wanted.get(contract) ?? null,
      }))
      .sort((a, b) => b.valueUsd - a.valueUsd),
  };
}

/** Put a new mix in place of the old one. Coins that aren't in it have no target any more. */
export async function saveTargets(userId: string, input: unknown) {
  if (!Array.isArray(input) || input.length > MAX_TARGETS) {
    throw new ApiError(400, "Say how much you want of each coin");
  }
  const targets = new Map<string, number>();
  for (const row of input) {
    const { contract, percent } = (row ?? {}) as Record<string, unknown>;
    if (typeof contract !== "string" || contract === "" || contract.length > 200) {
      throw new ApiError(400, "One of the coins isn't there any more. Open the page again.");
    }
    if (typeof percent !== "number" || !(percent >= 0 && percent <= 100)) {
      throw new ApiError(400, "Enter a percentage from 0 to 100");
    }
    targets.set(contract, percent);
  }
  const sum = [...targets.values()].reduce((a, b) => a + b, 0);
  if (sum > 100.01) {
    throw new ApiError(400, `Together that is ${Number(sum.toFixed(1))}%. Keep it to 100%.`);
  }
  await withLock(userId, async (tx) => {
    const [own, old] = await Promise.all([
      tx.asset.findMany({ where: assetsIn({ userId }), select: { contract: true } }),
      tx.target.findMany({ where: { userId }, select: { contract: true } }),
    ]);
    const known = new Set([...own, ...old].map((c) => c.contract));
    const data = [...targets]
      .filter(([contract]) => known.has(contract))
      .map(([contract, percent]) => ({ userId, contract, percent }));
    await tx.target.deleteMany({ where: { userId } });
    await tx.target.createMany({ data });
  });
}
