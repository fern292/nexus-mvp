import type { NamedCoin } from "@/lib/coin-names";
import { measurePosition, type Purchase } from "@/lib/position";

export const FIXING = "/portfolio/fixing";

/** Less than this many dollars isn't worth looking up what it cost. */
export const TOO_SMALL = 1;

/**
 * What can be wrong with the records of a coin:
 * - cost: coins nobody wrote down buying
 * - sold: more was sold than bought before it
 * - missing: purchases and sales leave more than there is
 * - free: a purchase for nothing, which is right for a gift and wrong for anything else
 */
export type GapKind = "cost" | "sold" | "missing" | "free";

export interface Gap {
  kind: GapKind;
  coin: NamedCoin;
  /** How many of the coin it is about. */
  amount: number;
  /** What those are worth now, when that is known. */
  usd: number | null;
}

export interface GapsAnswer {
  gaps: Gap[];
  /** Wallets and portfolios of which nobody said who has the keys. */
  unsaid: number;
  /** Coins with nothing written down that are left out, as they are worth very little or look like a scam. */
  leftOut: number;
  /** Coins in a wallet on Ethereum that were swapped for new ones. */
  old: NamedCoin[];
  /** Whether there is anything to look at. */
  isEmpty: boolean;
}

export interface Recorded {
  coin: NamedCoin;
  held: number;
  price: number | null;
  trades: Purchase[];
  isDanger: boolean;
}

/** Whether something is only good to know, as it can be right the way it is. */
export const canBeRight = (kind: GapKind) => kind === "free";

const ORDER: GapKind[] = ["missing", "sold", "cost", "free"];

/** What is missing or doesn't add up, coin by coin. What concerns the most money comes first. */
export function findGaps(coins: Recorded[]): { gaps: Gap[]; leftOut: number } {
  const gaps: Gap[] = [];
  let leftOut = 0;
  for (const { coin, held, price, trades, isDanger } of coins) {
    const add = (kind: GapKind, amount: number) => {
      const usd = price === null ? null : amount * price;
      if (usd !== null && usd < TOO_SMALL) return false;
      gaps.push({ kind, coin, amount, usd });
      return true;
    };
    const position = measurePosition(trades, held, price);
    const unexplained = position ? position.unexplained : held;
    // Coins without a price, or with signs of a scam, mostly came unasked and cost nothing.
    if (unexplained > 0 && (price === null || isDanger || !add("cost", unexplained))) leftOut++;
    if (!position) continue;
    if (position.missing > 0) add("missing", position.missing);
    if (position.unexplainedSales > 0) add("sold", position.unexplainedSales);
    const free = trades.filter((t) => t.kind === "BUY" && !t.isReward && t.paidUsd === 0);
    if (free.length > 0) {
      add(
        "free",
        free.reduce((sum, t) => sum + t.amount, 0)
      );
    }
  }
  gaps.sort(
    (a, b) =>
      Number(canBeRight(a.kind)) - Number(canBeRight(b.kind)) ||
      (b.usd ?? 0) - (a.usd ?? 0) ||
      ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)
  );
  return { gaps, leftOut };
}
