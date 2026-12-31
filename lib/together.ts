import type { Moving } from "@/lib/checkup-notes";
import type { NamedCoin } from "@/lib/coin-names";
import { alike } from "@/lib/price-moves";

export const TOGETHER = "/portfolio/together";
/** The most valuable ones say the most. */
export const COMPARED = 10;

/** From how alike two coins move: almost as one, mostly, a little, or each its own way. */
export type Bond = "one" | "mostly" | "little" | "own";
export const bondOf = (score: number): Bond =>
  score >= 0.8 ? "one" : score >= 0.5 ? "mostly" : score >= 0.2 ? "little" : "own";

export interface Pair {
  a: NamedCoin;
  b: NamedCoin;
  score: number;
  /** On how many days both went up or both went down, of those on which both moved. */
  sameDays: number;
  days: number;
}

export interface Together {
  /** The most alike first. */
  pairs: Pair[];
  /** How alike each coin moves to the others on average, the one most its own way last. */
  coins: Array<{ coin: NamedCoin; share: number; score: number }>;
  /** All pairs together, where larger holdings count for more. Null with fewer than two coins. */
  score: number | null;
  /** On the worst day for these coins together: how many of them fell. */
  worst: { day: string; fell: number; of: number } | null;
  /** The share that stays at $1, which falls with nothing. */
  stableShare: number;
}

function comparePair(a: Moving, b: Moving): Pair | null {
  const score = alike(a.moves, b.moves);
  if (score === null) return null;
  let [sameDays, days] = [0, 0];
  a.moves.forEach((x, i) => {
    const y = b.moves[i];
    if (!x || !y) return;
    days++;
    if (x > 0 === y > 0) sameDays++;
  });
  return { a: a.coin, b: b.coin, score, sameDays, days };
}

/** How the worst day went for each. `days` has the day of each move. */
function readWorst(coins: Moving[], days: string[]): Together["worst"] {
  let [worst, lowest]: [Together["worst"], number] = [null, 0];
  days.forEach((day, i) => {
    const known = coins.filter((c) => c.moves[i] !== null);
    if (known.length < coins.length) return;
    const moved = known.reduce((sum, c) => sum + c.share * c.moves[i]!, 0);
    if (moved >= lowest) return;
    lowest = moved;
    worst = { day, fell: known.filter((c) => c.moves[i]! < 0).length, of: known.length };
  });
  return worst;
}

/** Whether someone's coins really are different bets, or one bet with many names. */
export function compareAll(all: Array<Moving & { isStable: boolean }>, days: string[]): Together {
  const coins = all.filter((c) => !c.isStable).slice(0, COMPARED);
  const pairs: Pair[] = [];
  const own = new Map<string, { sum: number; weight: number }>();
  let [sum, weight] = [0, 0];
  const add = (coin: Moving, other: Moving, score: number) => {
    const known = own.get(coin.coin.contract) ?? { sum: 0, weight: 0 };
    known.sum += score * other.share;
    known.weight += other.share;
    own.set(coin.coin.contract, known);
  };
  coins.forEach((a, i) => {
    for (const b of coins.slice(i + 1)) {
      const pair = comparePair(a, b);
      if (!pair) continue;
      pairs.push(pair);
      add(a, b, pair.score);
      add(b, a, pair.score);
      sum += pair.score * a.share * b.share;
      weight += a.share * b.share;
    }
  });
  return {
    pairs: pairs.sort((a, b) => b.score - a.score),
    coins: coins
      .flatMap(({ coin, share }) => {
        const known = own.get(coin.contract);
        return known && known.weight > 0 ? [{ coin, share, score: known.sum / known.weight }] : [];
      })
      .sort((a, b) => b.score - a.score),
    score: weight > 0 ? sum / weight : null,
    worst: coins.length > 1 ? readWorst(coins, days) : null,
    stableShare: all.filter((c) => c.isStable).reduce((total, c) => total + c.share, 0),
  };
}
