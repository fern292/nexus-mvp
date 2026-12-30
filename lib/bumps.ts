import { dailyMoves } from "@/lib/price-moves";

/** "How bumpy is this coin?", for any coin. */
export const HOW_BUMPY = "/market/how-bumpy";
/** What every other coin is held against. */
export const YARDSTICK = "bitcoin";
export const BUMP_DAYS = 365;

/** Such as /market/how-bumpy/solana. */
export const bumpyPath = (coin: string) => `${HOW_BUMPY}/${encodeURIComponent(coin)}`;
export const bumpsKey = (coin: string) => `/api/market/coins/${encodeURIComponent(coin)}/bumps`;

/** With fewer days than this, the numbers say little. */
const MIN_DAYS = 30;
/** A day with a larger move than this counts as a big one, in percent. */
export const BIG_MOVE = 5;

interface Move {
  day: string;
  percent: number;
}

/** How a price moved from day to day, all in percent. */
export interface Bumps {
  /** On how many days that is known. */
  days: number;
  /** Half of all days moved less than this, up or down. */
  usual: number;
  best: Move;
  worst: Move;
  /** Days that moved more than BIG_MOVE, up or down. */
  bigDays: number;
  /** The deepest fall from a high to a low after it. Null when it never fell. */
  fall: { from: string; to: string; percent: number } | null;
}

export interface BumpsAnswer {
  coin: { id: string | null; contract: string; name: string; symbol: string };
  /** Null when too little is known about it. */
  own: Bumps | null;
  /** The same for Bitcoin. Null when the coin is Bitcoin, or when it isn't known. */
  bitcoin: Bumps | null;
}

/** The middle one, or halfway between the two in the middle. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function deepestFall(days: string[], prices: Map<string, number>): Bumps["fall"] {
  let top: { day: string; usd: number } | null = null;
  let deepest: Bumps["fall"] = null;
  for (const day of days) {
    const usd = prices.get(day);
    if (!usd) continue;
    if (!top || usd > top.usd) top = { day, usd };
    const percent = (usd / top.usd - 1) * 100;
    if (percent < (deepest?.percent ?? 0)) deepest = { from: top.day, to: day, percent };
  }
  return deepest;
}

/** `days` in order, the earliest first. Null when too little is known. */
export function measureBumps(days: string[], prices: Map<string, number>): Bumps | null {
  const moves = dailyMoves(days, prices).flatMap((move, i): Move[] =>
    move === null ? [] : [{ day: days[i + 1], percent: move * 100 }]
  );
  if (moves.length < MIN_DAYS) return null;
  return {
    days: moves.length,
    usual: median(moves.map((m) => Math.abs(m.percent))),
    best: moves.reduce((a, b) => (b.percent > a.percent ? b : a)),
    worst: moves.reduce((a, b) => (b.percent < a.percent ? b : a)),
    bigDays: moves.filter((m) => Math.abs(m.percent) > BIG_MOVE).length,
    fall: deepestFall(days, prices),
  };
}
