import { nameCoins } from "@/lib/coin-names";
import { toAmount } from "@/lib/format";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";
import type { HeldCoin } from "@/lib/sell-plan";

/** How many someone has of each coin that has a price, the most valuable first. */
export async function readHeldCoins(userId: string): Promise<HeldCoin[]> {
  await refreshPrices(userId);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId }), { balance: { not: "0" }, priceUsd: { gt: 0 } }] },
    select: { contract: true, balance: true, decimals: true, priceUsd: true },
  });
  const held = new Map<string, { amount: number; priceUsd: number }>();
  for (const { contract, balance, decimals, priceUsd } of assets) {
    const amount = (held.get(contract)?.amount ?? 0) + toAmount(balance, decimals);
    held.set(contract, { amount, priceUsd: priceUsd! });
  }
  const names = await nameCoins(userId, [...held.keys()]);
  return [...held]
    .map(([contract, one]) => ({
      coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
      ...one,
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount * b.priceUsd - a.amount * a.priceUsd);
}
