/** One time someone bought a coin. */
export interface Purchase {
  id: string;
  /** A day, as 2026-03-14. */
  boughtOn: string;
  amount: number;
  /** For all of it together. Zero for coins that were a gift. */
  paidUsd: number;
}

export interface Position {
  /** What one coin cost on average. */
  averageUsd: number;
  /** What the coins still there cost. */
  costUsd: number;
  /** How much of the coin has no purchase behind it, so that nobody knows what it cost. */
  unexplained: number;
  gainUsd: number | null;
  /** Null without a price, and for coins that cost nothing. */
  gainPercent: number | null;
}

/** Up or down since it was bought, in percent. */
export const gainPercent = (worth: number | null, cost: number) =>
  worth === null || cost <= 0 ? null : (worth / cost - 1) * 100;

/**
 * How the coins someone has did since they bought them. With fewer coins than they bought, the
 * rest was sold or moved, and what is left counts at the average price. With more, only the ones
 * whose cost is known count.
 */
export function measurePosition(
  purchases: Purchase[],
  held: number,
  price: number | null
): Position | null {
  const bought = purchases.reduce((sum, p) => sum + p.amount, 0);
  if (bought <= 0) return null;
  const averageUsd = purchases.reduce((sum, p) => sum + p.paidUsd, 0) / bought;
  const counted = Math.min(held, bought);
  const costUsd = averageUsd * counted;
  const worth = price === null ? null : counted * price;
  return {
    averageUsd,
    costUsd,
    // Adding up typed numbers can leave a speck of difference.
    unexplained: held - bought > held * 1e-6 ? held - bought : 0,
    gainUsd: worth === null ? null : worth - costUsd,
    gainPercent: gainPercent(worth, costUsd),
  };
}
