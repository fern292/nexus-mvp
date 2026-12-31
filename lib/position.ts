import type { SpentAs } from "@/lib/spent";

/** One time someone bought or sold a coin. */
export interface Purchase {
  id: string;
  kind: "BUY" | "SELL";
  /** A day, as 2026-03-14. */
  boughtOn: string;
  amount: number;
  /** Paid or received for all of it together. Zero for coins that were a gift. */
  paidUsd: number;
  /** The same as it was typed, when that was in another currency than dollars. */
  paid?: number | null;
  currency?: string | null;
  /** Came in as a reward, for example from staking. What was paid is what it was worth then. */
  isReward?: boolean;
  /** For a sale: they were paid with or given away. What was received is what they were worth. */
  spentAs?: SpentAs | null;
  /** The wallet or exchange it happened in, when that is known. */
  place?: string | null;
  /** The portfolio kept by hand whose amount it changed, if any. */
  portfolioId?: string | null;
}

/** Coins that went from one wallet or exchange to another. */
export interface Move {
  id: string;
  /** A day, as 2026-03-14. */
  day: string;
  amount: number;
  from: string;
  to: string;
}

export interface Position {
  /** What one of the coins that are left cost on average. Null when none with a known cost are. */
  averageUsd: number | null;
  /** What the coins still there cost. */
  costUsd: number;
  /** How much of the coin has no purchase behind it, so that nobody knows what it cost. */
  unexplained: number;
  /** How many coins purchases and sales leave beyond what is there. */
  missing: number;
  gainUsd: number | null;
  /** Null without a price, and for coins that cost nothing. */
  gainPercent: number | null;
  /** What sales brought in above what those coins cost, without gifts. Null when nothing was sold. */
  takenUsd: number | null;
  /** The same for each sale, by its id. Null when nobody knows what the coins had cost. */
  sales: Map<string, number | null>;
  /** How much was sold without a purchase before it. */
  unexplainedSales: number;
}

/** Up or down since it was bought, in percent. */
export const gainPercent = (worth: number | null, cost: number) =>
  worth === null || cost <= 0 ? null : (worth / cost - 1) * 100;

/** Adding up typed numbers can leave a speck of difference. */
export const isSpeck = (rest: number, of: number) => rest <= of * 1e-6;

/** Oldest first. Within a day buying comes first, as nobody can sell what they don't have. */
export const inOrder = (trades: Purchase[]) =>
  [...trades].sort((a, b) => a.boughtOn.localeCompare(b.boughtOn) || a.kind.localeCompare(b.kind));

/**
 * How the coins someone has did since they bought them, and what they made by selling. Every coin
 * counts at the average price of those that were there. With fewer coins than purchases and sales
 * leave, the rest was moved or sold without a note. With more, only the ones whose cost is known
 * count.
 */
export function measurePosition(
  trades: Purchase[],
  held: number,
  price: number | null
): Position | null {
  if (trades.length === 0) return null;
  let amount = 0;
  let cost = 0;
  let unexplainedSales = 0;
  const sales = new Map<string, number | null>();
  for (const trade of inOrder(trades)) {
    if (trade.kind === "BUY") {
      amount += trade.amount;
      cost += trade.paidUsd;
      continue;
    }
    const known = Math.min(trade.amount, amount);
    const costOfThese = known > 0 ? (cost * known) / amount : 0;
    const received = (trade.paidUsd * known) / trade.amount;
    // Nobody gains by giving something away.
    if (trade.spentAs !== "gift") {
      sales.set(trade.id, known > 0 ? received - costOfThese : null);
    }
    if (!isSpeck(trade.amount - known, trade.amount)) unexplainedSales += trade.amount - known;
    if (isSpeck(amount - known, amount)) amount = cost = 0;
    else {
      amount -= known;
      cost -= costOfThese;
    }
  }

  const taken = [...sales.values()].filter((gain) => gain !== null);
  const averageUsd = amount > 0 ? cost / amount : null;
  const counted = Math.min(held, amount);
  const costUsd = (averageUsd ?? 0) * counted;
  const worth = price === null || averageUsd === null ? null : counted * price;
  return {
    averageUsd,
    costUsd,
    unexplained: isSpeck(held - amount, held) ? 0 : held - amount,
    missing: isSpeck(amount - held, amount) ? 0 : amount - held,
    gainUsd: worth === null ? null : worth - costUsd,
    gainPercent: gainPercent(worth, costUsd),
    takenUsd: taken.length > 0 ? taken.reduce((sum, gain) => sum + gain, 0) : null,
    sales,
    unexplainedSales,
  };
}
