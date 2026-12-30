import { ApiError } from "@/lib/api-error";
import { storedCategory } from "@/lib/category-coins";
import { type Crash, type CrashAnswer, PAST_CRASHES } from "@/lib/crash-list";
import { logError } from "@/lib/log";
import { getPricesOnDays } from "@/lib/prices";
import { STABLE } from "@/lib/records";
import { readMix } from "@/lib/targets";
import { NATIVE } from "@/lib/tokens";

/** What past crashes would do to everything someone has now. */
export async function readCrashes(userId: string): Promise<CrashAnswer> {
  const { totalUsd, coins } = await readMix(userId);
  const held = coins.filter((c) => c.valueUsd > 0);
  if (held.length === 0) return { totalUsd: 0, crashes: [] };
  const days = PAST_CRASHES.flatMap(({ from, to }) => [from, to]);
  const contracts = [...new Set([NATIVE, ...held.map((c) => c.coin.contract)])];
  const [prices, stable] = await Promise.all([
    getPricesOnDays(contracts, days).catch((err) => {
      logError("[crashes] Past prices failed:", err);
      return null;
    }),
    storedCategory(STABLE),
  ]);
  const changeOf = (contract: string, { from, to }: Pick<Crash, "from" | "to">) => {
    const [before, after] = [prices?.get(from)?.get(contract), prices?.get(to)?.get(contract)];
    return before && after ? (after / before - 1) * 100 : null;
  };
  const isStable = new Set(stable ?? []);
  return {
    totalUsd,
    crashes: PAST_CRASHES.map((crash) => {
      const usual = changeOf(NATIVE, crash);
      // Without it nothing could be said about coins that are newer.
      if (usual === null) {
        throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
      }
      return {
        ...crash,
        coins: held.map(({ coin, valueUsd }) => {
          const known = changeOf(coin.contract, crash);
          if (known !== null) return { coin, valueUsd, change: known, isGuess: false };
          // One that is meant to stay at $1 isn't guessed to lose most of it.
          const staysPut = coin.id !== null && isStable.has(coin.id);
          return { coin, valueUsd, change: staysPut ? 0 : usual, isGuess: !staysPut };
        }),
      };
    }),
  };
}
