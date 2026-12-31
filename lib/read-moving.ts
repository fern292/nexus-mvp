import { ApiError } from "@/lib/api-error";
import type { CoinShare, Moving } from "@/lib/checkup-notes";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { dailyMoves } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";
import { staysAtOne } from "@/lib/stable-alerts";

const AT_ONCE = 6;
const TIME_MS = 20_000;

/** How each coin moved from day to day. Coins whose past isn't known are left out. */
export async function readMoving(
  coins: CoinShare[],
  days: string[]
): Promise<Array<Moving & { isStable: boolean }>> {
  const past = new Map<string, Map<string, number>>();
  let failed = 0;
  await inParallel(coins, AT_ONCE, Date.now() + TIME_MS, async ({ coin }) => {
    try {
      past.set(coin.contract, await getDailyPrices(coin.contract, days));
    } catch (err) {
      failed++;
      if (failed === 1) logError("[moving] Past prices failed:", err);
    }
  });
  if (coins.length > 0 && failed === coins.length) {
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  }
  return coins.flatMap(({ coin, share }) => {
    const prices = past.get(coin.contract);
    const known = days.flatMap((day) => prices?.get(day) ?? []);
    if (!prices || known.length < 2) return [];
    return [{ coin, share, moves: dailyMoves(days, prices), isStable: staysAtOne(known) }];
  });
}
