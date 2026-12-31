import { findDangers } from "@/lib/coin-safety";
import { nameCoins } from "@/lib/coin-names";
import { toAmount } from "@/lib/format";
import { findGaps, type GapsAnswer } from "@/lib/gaps";
import { logError } from "@/lib/log";
import { owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { groupPurchases } from "@/lib/purchases";
import { readKept } from "@/lib/read-kept";
import { assetsIn } from "@/lib/scope";

/** What is missing in someone's records, or doesn't add up. */
export async function readGaps(userId: string): Promise<GapsAnswer> {
  const [assets, purchases, places] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
    }),
    groupPurchases(userId),
    readKept(userId),
  ]);
  const held = new Map<string, { amount: number; price: number | null }>();
  for (const { contract, balance, decimals, priceUsd } of assets) {
    // What someone owes is no coin they bought.
    if (owedCoin(contract)) continue;
    const known = held.get(contract);
    held.set(contract, {
      amount: (known?.amount ?? 0) + toAmount(balance, decimals),
      price: priceUsd || (known?.price ?? null),
    });
  }
  const contracts = [...new Set([...held.keys(), ...purchases.keys()])];
  const unwritten = [...held].flatMap(([c, { price }]) =>
    price !== null && !purchases.has(c) ? [c] : []
  );
  const [names, dangers] = await Promise.all([
    nameCoins(userId, contracts),
    // Without this a scam may be on the list, which is better than no list.
    findDangers(unwritten).catch((err) => {
      logError("[gaps] Safety check failed:", err);
      return [];
    }),
  ]);
  const isDanger = new Set(dangers);
  return {
    ...findGaps(
      contracts.map((contract) => ({
        coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
        held: held.get(contract)?.amount ?? 0,
        price: held.get(contract)?.price ?? null,
        trades: purchases.get(contract) ?? [],
        isDanger: isDanger.has(contract),
      }))
    ),
    unsaid: places.filter((p) => p.keeper === null).length,
    isEmpty: contracts.length === 0,
  };
}
