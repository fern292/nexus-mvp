import { nameCoins, type NamedCoin } from "@/lib/coin-names";
import { toAmount } from "@/lib/format";
import { groupMoves } from "@/lib/moves";
import { owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { groupPurchases } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";
import { toSellable, type Sellable } from "@/lib/what-if";

/** Everything someone could sell, the most valuable first. A coin nobody prices is left out. */
export async function listSellable(userId: string): Promise<Sellable<NamedCoin>[]> {
  const [assets, purchases, moves] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
      orderBy: { priceUpdatedAt: { sort: "asc", nulls: "first" } },
    }),
    groupPurchases(userId),
    groupMoves(userId),
  ]);
  const coins = new Map<string, { held: number; price: number | null }>();
  for (const { contract, balance, decimals, priceUsd } of assets) {
    if (owedCoin(contract)) continue;
    const known = coins.get(contract);
    const held = (known?.held ?? 0) + toAmount(balance, decimals);
    // The newest price, which comes last. What was added a moment ago may not have one yet.
    coins.set(contract, { held, price: priceUsd || (known?.price ?? null) });
  }
  const priced = [...coins].flatMap(([contract, { held, price }]) =>
    price === null ? [] : [[contract, { held, price }] as const]
  );
  const names = await nameCoins(
    userId,
    priced.map(([contract]) => contract)
  );
  return priced
    .map(([contract, { held, price }]) =>
      toSellable(
        names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
        held,
        price,
        purchases.get(contract) ?? [],
        moves.get(contract)
      )
    )
    .sort((a, b) => b.held * b.price - a.held * a.price);
}
