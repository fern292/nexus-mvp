import { nameCoins } from "@/lib/coin-names";
import { compareCoin, type ComparisonReport, type Rival, RIVALS } from "@/lib/compare";
import { ApiError } from "@/lib/api";
import { logError } from "@/lib/log";
import { toAmount } from "@/lib/format";
import { getShopPrices, getSp500 } from "@/lib/index-prices";
import { refreshPrices } from "@/lib/portfolio";
import { getDailyPrices, getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { groupPurchases } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";

const COINS = { bitcoin: "coingecko:bitcoin", ethereum: "native" };

/** Prices in the shops can be put next to someone's coins as well, as if they had bought those. */
type Measure = Rival | "inflation";

/** What the rival cost on each of these days, and costs now. */
async function readRival(rival: Measure, days: string[]) {
  if (rival === "inflation") return getShopPrices();
  if (rival === "sp500") return getSp500();
  const contract = COINS[rival];
  const [daily, now] = await Promise.all([
    getDailyPrices(contract, days),
    getPrices([contract]).then((prices) => prices.get(contract)?.usd),
  ]);
  if (now === undefined) throw new Error(`No price for ${rival}`);
  return { now, on: (day: string) => daily.get(day) ?? null };
}

/** How everything someone bought did next to a rival. Null when no purchase is written down. */
export async function comparePortfolio(
  userId: string,
  rival: Measure
): Promise<ComparisonReport | null> {
  const byContract = await groupPurchases(userId);
  const days = [...byContract.values()].flat().map((t) => t.boughtOn);
  if (days.length === 0) return null;

  await refreshPrices(userId);
  const [names, assets, other] = await Promise.all([
    nameCoins(userId, [...byContract.keys()]),
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
    }),
    readRival(rival, days),
  ]).catch((err) => {
    logError("[compare] Failed:", err);
    throw new ApiError(
      502,
      rival === "inflation"
        ? "Prices in the shops can't be read just now. Try again in a minute."
        : `What ${RIVALS[rival]} did can't be read just now. Try again in a minute.`
    );
  });

  const today = new Date().toISOString().slice(0, 10);
  // The same coin someone has was priced a little earlier, and mustn't seem to beat itself.
  const own =
    rival === "sp500" || rival === "inflation"
      ? null
      : assets.find((a) => a.contract === COINS[rival]);
  const now = own?.priceUsd ?? other.now;
  const prices = { now, on: (day: string) => other.on(day) ?? (day >= today ? now : null) };
  const report: ComparisonReport = {
    paidUsd: 0,
    gainUsd: 0,
    otherGainUsd: 0,
    rewardsUsd: 0,
    since: days.reduce((a, b) => (a < b ? a : b)),
    coins: [],
    left: [],
  };
  for (const [contract, trades] of byContract) {
    const coin = names.get(contract) ?? { contract, id: null, symbol: "", name: contract };
    const mine = assets.filter((a) => a.contract === contract);
    const held = mine.reduce((sum, a) => sum + toAmount(a.balance, a.decimals), 0);
    const price = mine.find((a) => a.priceUsd !== null)?.priceUsd ?? null;
    const result = compareCoin(trades, held, price, prices);
    if (!result) {
      report.left.push(coin.name);
      continue;
    }
    const { rewardsUsd, ...comparison } = result;
    report.rewardsUsd += rewardsUsd;
    report.paidUsd += comparison.paidUsd;
    report.gainUsd += comparison.gainUsd;
    report.otherGainUsd += comparison.otherGainUsd;
    report.coins.push({ coin, ...comparison });
  }
  const lead = (c: { gainUsd: number; otherGainUsd: number }) => c.gainUsd - c.otherGainUsd;
  report.coins.sort((a, b) => lead(b) - lead(a));
  report.left.sort();
  return report;
}
