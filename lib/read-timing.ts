import { ApiError } from "@/lib/api-error";
import { daysOf, rangeOf, type TimedBuy, type TimingAnswer } from "@/lib/buy-timing";
import { nameCoins } from "@/lib/coin-names";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { getDailyPrices } from "@/lib/prices";
import { groupPurchases } from "@/lib/purchases";

const AT_ONCE = 6;
const TIME_MS = 20_000;

/** Each purchase next to the lowest and highest price of its coin in that year. */
export async function readTiming(userId: string): Promise<TimingAnswer> {
  const today = new Date().toISOString().slice(0, 10);
  // What came in as a reward or a gift wasn't bought at a time someone chose.
  const bought = [...(await groupPurchases(userId))].flatMap(([contract, all]) => {
    const buys = all.filter(
      (p) => p.kind === "BUY" && !p.isReward && p.paidUsd > 0 && p.amount > 0
    );
    return buys.length > 0 ? [{ contract, buys }] : [];
  });
  const names = await nameCoins(
    userId,
    bought.map((b) => b.contract)
  );
  const timed: TimedBuy[] = [];
  let leftOut = bought.reduce((sum, b) => sum + b.buys.length, 0);
  let failed = 0;
  await inParallel(bought, AT_ONCE, Date.now() + TIME_MS, async ({ contract, buys }) => {
    const years = [...new Set(buys.map((b) => b.boughtOn.slice(0, 4)))];
    const days = new Map(years.map((year) => [year, daysOf(year, today)]));
    try {
      const prices = await getDailyPrices(contract, [...days.values()].flat());
      const ranges = new Map(
        years.map((year) => [
          year,
          rangeOf(days.get(year)!.flatMap((day) => prices.get(day) ?? [])),
        ])
      );
      for (const { id, boughtOn, amount, paidUsd } of buys) {
        const range = ranges.get(boughtOn.slice(0, 4));
        if (!range) continue;
        leftOut--;
        if (range === "still") continue;
        const coin = names.get(contract) ?? { contract, id: null, symbol: "", name: contract };
        timed.push({ id, coin, day: boughtOn, price: paidUsd / amount, paidUsd, ...range });
      }
    } catch (err) {
      failed++;
      if (failed === 1) logError("[timing] Past prices failed:", err);
    }
  });
  if (bought.length > 0 && failed === bought.length) {
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  }
  return { buys: timed.sort((a, b) => b.day.localeCompare(a.day)), leftOut };
}
