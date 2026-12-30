import type { NamedCoin } from "@/lib/coin-names";
import { alike } from "@/lib/price-moves";

export const CHECKUP = "/portfolio/checkup";
/** How many days back it looks. */
export const CHECKUP_DAYS = 90;
/** Coins that move this much alike or more count as moving together. */
const TOGETHER = 0.8;

/** From here on one coin is most of it, or a large part. In percent. */
export const MOST = 50;
export const LARGE = 30;
/** Falling this much in a day, or this much in small coins, is worth a look. In percent. */
export const DEEP_FALL = 15;
export const MANY_SMALL = 20;

export interface CoinShare {
  coin: NamedCoin;
  /** In percent of everything. */
  share: number;
}

export interface Checkup {
  totalUsd: number;
  /** How many coins there are, and the one worth the most. */
  count: number;
  largest: (CoinShare & { isStable: boolean }) | null;
  /** Coins that rise and fall together. The largest group first. */
  groups: Array<{ coins: NamedCoin[]; share: number }>;
  /** The day on which what someone has now would have lost the most. Null when that isn't known. */
  worst: { day: string; percent: number } | null;
  /** The share that is meant to stay at $1. */
  stableShare: number;
  /** Coins that aren't among the thousand largest. Null while that list isn't there. */
  small: { coins: NamedCoin[]; share: number } | null;
  /** Coins of which many more are still to come. The most valuable first. */
  toCome: Array<{ coin: NamedCoin; share: number; percent: number; isLocked: boolean }>;
  /** Coins with signs of a scam. */
  dangers: NamedCoin[];
  /** Coins that are far from the share someone said they want. */
  drifted: NamedCoin[];
  /** The share whose past prices are known, which is what the parts about movement go by. */
  knownShare: number;
}

export interface Moving extends CoinShare {
  moves: Array<number | null>;
}

/**
 * Put coins together that all move alike. The most valuable comes first, and a coin only joins
 * when it moves like every other in the group, so that no group grows by a chain of likenesses.
 */
export function groupAlike(coins: Moving[]): Array<{ coins: NamedCoin[]; share: number }> {
  const groups: Moving[][] = [];
  for (const coin of coins) {
    const home = groups.find((group) =>
      group.every((other) => (alike(other.moves, coin.moves) ?? 0) >= TOGETHER)
    );
    if (home) home.push(coin);
    else groups.push([coin]);
  }
  return groups
    .filter((group) => group.length > 1)
    .map((group) => ({
      coins: group.map((c) => c.coin),
      share: group.reduce((sum, c) => sum + c.share, 0),
    }))
    .sort((a, b) => b.share - a.share);
}

/** Less of everything than this having a price on a day says too little about the whole. */
const MOST_OF_IT = 0.8;

/** The worst day for coins in these shares. `days` has the day of each move. */
export function worstDay(coins: Moving[], days: string[]): Checkup["worst"] {
  const all = coins.reduce((sum, c) => sum + c.share, 0);
  let worst: Checkup["worst"] = null;
  days.forEach((day, i) => {
    const known = coins.filter((c) => c.moves[i] !== null);
    const share = known.reduce((sum, c) => sum + c.share, 0);
    if (share === 0 || share < all * MOST_OF_IT) return;
    const percent = (known.reduce((sum, c) => sum + c.share * c.moves[i]!, 0) / share) * 100;
    if (percent < (worst?.percent ?? 0)) worst = { day, percent };
  });
  return worst;
}
