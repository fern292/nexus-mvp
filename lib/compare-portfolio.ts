import { nameCoins } from "@/lib/coin-names";
import { compareCoin, type ComparisonReport } from "@/lib/compare";
import { ApiError } from "@/lib/api";
import { toAmount } from "@/lib/format";
import { refreshPrices } from "@/lib/portfolio";
import { getDailyPrices, getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { groupPurchases } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";

const BITCOIN = "coingecko:bitcoin";

/** How everything someone bought did next to Bitcoin. Null when no purchase is written down. */
export async function compareWithBitcoin(userId: string): Promise<ComparisonReport | null> {
  const byContract = await groupPurchases(userId);
  const days = [...byContract.values()].flat().map((t) => t.boughtOn);
  if (days.length === 0) return null;

  await refreshPrices(userId);
  const [names, assets, daily, now] = await Promise.all([
    nameCoins(userId, [...byContract.keys()]),
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
    }),
    getDailyPrices(BITCOIN, days),
    getPrices([BITCOIN]).then((prices) => prices.get(BITCOIN)?.usd),
  ]).catch((err) => {
    console.error("[compare] Failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "Bitcoin's prices can't be read just now. Try again in a minute.");
  });
  if (now === undefined) throw new ApiError(502, "Bitcoin's price can't be read just now");

  const today = new Date().toISOString().slice(0, 10);
  // Bitcoin someone has was priced a little earlier, and mustn't seem to beat itself.
  const ownPrice = assets.find((a) => a.contract === BITCOIN)?.priceUsd;
  const bitcoin = {
    now: ownPrice ?? now,
    on: (day: string) => daily.get(day) ?? (day >= today ? (ownPrice ?? now) : null),
  };
  const report: ComparisonReport = {
    paidUsd: 0,
    gainUsd: 0,
    bitcoinGainUsd: 0,
    rewardsUsd: 0,
    since: days.reduce((a, b) => (a < b ? a : b)),
    coins: [],
    left: [],
  };
  for (const [contract, trades] of byContract) {
    const coin = names.get(contract) ?? { contract, id: null, symbol: "", name: contract };
    const own = assets.filter((a) => a.contract === contract);
    const held = own.reduce((sum, a) => sum + toAmount(a.balance, a.decimals), 0);
    const price = own.find((a) => a.priceUsd !== null)?.priceUsd ?? null;
    const result = compareCoin(trades, held, price, bitcoin);
    if (!result) {
      report.left.push(coin.name);
      continue;
    }
    const { rewardsUsd, ...comparison } = result;
    report.rewardsUsd += rewardsUsd;
    report.paidUsd += comparison.paidUsd;
    report.gainUsd += comparison.gainUsd;
    report.bitcoinGainUsd += comparison.bitcoinGainUsd;
    report.coins.push({ coin, ...comparison });
  }
  const lead = (c: { gainUsd: number; bitcoinGainUsd: number }) => c.gainUsd - c.bitcoinGainUsd;
  report.coins.sort((a, b) => lead(b) - lead(a));
  report.left.sort();
  return report;
}
