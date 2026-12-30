import { ApiError } from "@/lib/api-error";
import { type Checkup, CHECKUP_DAYS, groupAlike, type Moving, worstDay } from "@/lib/checkup-notes";
import { findDangers } from "@/lib/coin-safety";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { readCaps } from "@/lib/market-caps";
import { marketCoins, readSupplies } from "@/lib/market-data";
import { dailyMoves, daysBefore } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";
import { staysAtOne } from "@/lib/stable-alerts";
import { endOf } from "@/lib/supplies";
import { MANY_TO_COME, toCome } from "@/lib/supply-list";
import { hasDrifted } from "@/lib/target-mix";
import { readMix } from "@/lib/targets";

/** Coins under this many percent hardly change what happens to everything together. */
const MIN_SHARE = 1;
const MAX_LOOKED_AT = 25;
const AT_ONCE = 6;
const TIME_MS = 20_000;
/** With fewer the list of the largest coins isn't complete. */
const WHOLE_LIST = 500;
/** With less than this known about the past, nothing is said about how the whole moves. */
const MIN_KNOWN = 80;

/** What stands out about all of someone's coins together. */
export async function readCheckup(userId: string): Promise<Checkup> {
  const mix = await readMix(userId);
  const held = mix.coins.filter((c) => c.valueUsd > 0);
  const days = daysBefore(CHECKUP_DAYS + 1);
  const worthALook = held.filter((c) => c.share >= MIN_SHARE).slice(0, MAX_LOOKED_AT);
  const past = new Map<string, Map<string, number>>();
  let failed = 0;
  const [dangers, market, supplies] = await Promise.all([
    findDangers(held.map((c) => c.coin.contract)),
    marketCoins(),
    readSupplies(),
    inParallel(worthALook, AT_ONCE, Date.now() + TIME_MS, async ({ coin }) => {
      try {
        past.set(coin.contract, await getDailyPrices(coin.contract, days));
      } catch (err) {
        failed++;
        if (failed === 1) logError("[checkup] Past prices failed:", err);
      }
    }),
  ]);
  if (worthALook.length > 0 && failed === worthALook.length) {
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  }

  const moving: Array<Moving & { isStable: boolean }> = worthALook.flatMap(({ coin, share }) => {
    const prices = past.get(coin.contract);
    const known = days.flatMap((day) => prices?.get(day) ?? []);
    if (!prices || known.length < 2) return [];
    return [{ coin, share, moves: dailyMoves(days, prices), isStable: staysAtOne(known) }];
  });
  const shareOf = (coins: Array<{ share: number }>) => coins.reduce((sum, c) => sum + c.share, 0);
  const stable = moving.filter((c) => c.isStable);
  const knownShare = shareOf(moving);

  const top = market.filter((c) => c.isTop);
  const listed = new Set(top.map((c) => c.contract));
  const smallestCap = Math.min(...top.flatMap((c) => c.marketCap ?? []));
  const unlisted = held.filter((c) => !listed.has(c.coin.contract));
  const caps =
    top.length >= WHOLE_LIST ? await readCaps(unlisted.map((c) => c.coin.contract)) : null;
  const small = unlisted.filter((c) => (caps?.get(c.coin.contract) ?? 0) < smallestCap);
  const listedAs = new Map(market.map((c) => [c.contract, c]));
  const isStable = new Set(stable.map((c) => c.coin.contract));
  const isDangerous = new Set(dangers);
  return {
    totalUsd: mix.totalUsd,
    count: held.length,
    largest: held[0]
      ? {
          coin: held[0].coin,
          share: held[0].share,
          isStable: stable.some((c) => c.coin.contract === held[0].coin.contract),
        }
      : null,
    groups: groupAlike(moving.filter((c) => !c.isStable)),
    worst: knownShare >= MIN_KNOWN ? worstDay(moving, days.slice(1)) : null,
    stableShare: shareOf(stable),
    small: caps ? { coins: small.map((c) => c.coin), share: shareOf(small) } : null,
    toCome: worthALook.flatMap(({ coin, share }) => {
      const { id, supply } = listedAs.get(coin.contract) ?? {};
      const known = id ? supplies[id] : undefined;
      // More stablecoins are made whenever someone pays for them, which takes nothing from the others.
      if (!known || !supply || isStable.has(coin.contract)) return [];
      const { end, isLocked } = endOf(supply, known);
      const percent = toCome({ now: supply, end });
      return percent > MANY_TO_COME ? [{ coin, share, percent, isLocked }] : [];
    }),
    dangers: held.filter((c) => isDangerous.has(c.coin.contract)).map((c) => c.coin),
    drifted: mix.coins
      .filter((c) => c.target !== null && hasDrifted(c.share, c.target))
      .map((c) => c.coin),
    knownShare,
  };
}
