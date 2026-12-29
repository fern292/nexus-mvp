import { measurePosition } from "@/lib/position";
import { prisma } from "@/lib/prisma";
import { toPurchase } from "@/lib/purchases";

/** Someone and one of their coins. */
type Owned = { userId: string; contract: string | null };

const keyOf = ({ userId, contract }: Owned) => `${userId} ${contract}`;

/**
 * What each of these people paid for one of their coins on average, for the coins they still have
 * by the purchases and sales they wrote down. Null for coins without a known cost, and for ones
 * that cost nothing.
 */
export async function readAverageCosts(wanted: Owned[]): Promise<(owned: Owned) => number | null> {
  if (wanted.length === 0) return () => null;
  const rows = await prisma.purchase.findMany({
    where: {
      userId: { in: [...new Set(wanted.map((w) => w.userId))] },
      contract: { in: [...new Set(wanted.flatMap((w) => w.contract ?? []))] },
    },
  });
  const byOwner = Map.groupBy(rows, keyOf);
  return (owned) => {
    const trades = (byOwner.get(keyOf(owned)) ?? []).map(toPurchase);
    return measurePosition(trades, 0, null)?.averageUsd || null;
  };
}
