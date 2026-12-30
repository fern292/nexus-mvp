/** How fearful or greedy the market looks, going by prices alone. */
export const MOOD = "/market/mood";
/** How many days back the line on the page goes. */
export const MOOD_DAYS = 365;
/** The longest any part of it looks back from a day. */
export const LOOK_BACK = 365;
/** How many large coins are asked whether they rose. */
export const MOOD_COINS = 20;

export const MOOD_PARTS = ["trend", "breadth", "calm", "distance"] as const;
export type MoodPart = (typeof MOOD_PARTS)[number];

export interface DayMood {
  /** From 0, very fearful, to 100, very greedy: the average of the parts. */
  score: number;
  /** What each part measured in percent, and the points it gets for that. */
  parts: Record<MoodPart, { value: number; score: number }>;
}

export interface Mood extends DayMood {
  /** The days before today, the oldest first. */
  past: Array<{ day: string; score: number }>;
  /** How many coins the breadth goes by. */
  coins: number;
  /** The index CoinGecko makes, which Market Watch shows. Null when it isn't known. */
  coinGecko: number | null;
  fetchedAt: number;
}

const TREND_DAYS = 90;
const MONTH = 30;
/** With fewer of the days a part looks at than this share, it isn't known. */
const ENOUGH = 0.8;

const clamp = (score: number) => Math.min(100, Math.max(0, score));
type Prices = Array<number | undefined>;

/** The prices of the `count` days before a day, or null when too many are missing. */
function before(prices: Prices, at: number, count: number): number[] | null {
  if (at < count) return null;
  const known = prices.slice(at - count, at).filter((p): p is number => p !== undefined);
  return known.length >= count * ENOUGH ? known : null;
}

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** How far a price moves on a usual one of these days. */
function usualMove(prices: number[]): number {
  return median(prices.slice(1).map((p, i) => Math.abs(p / prices[i] - 1)));
}

/** The mood on one day, by its place in the lists. Null when a part of it isn't known. */
export function moodOn(at: number, bitcoin: Prices, others: Prices[]): DayMood | null {
  const price = bitcoin[at];
  const [quarter, month, year] = [TREND_DAYS, MONTH, LOOK_BACK].map((n) => before(bitcoin, at, n));
  if (price === undefined || !quarter || !month || !year) return null;

  // 25% above its average is all greed, and 25% below it all fear.
  const average = quarter.reduce((a, b) => a + b, 0) / quarter.length;
  const trend = (price / average - 1) * 100;

  const compared = [bitcoin, ...others].flatMap((prices) => {
    const [now, then] = [prices[at], prices[at - MONTH]];
    return now === undefined || then === undefined ? [] : [now > then];
  });
  const breadth = (compared.filter(Boolean).length / compared.length) * 100;
  if (compared.length < (others.length + 1) / 2) return null;

  // Twice as bumpy as usual is all fear, and half as bumpy all greed.
  const usual = usualMove(year);
  // A price that never moved isn't bumpier than usual.
  const times = usual > 0 ? usualMove([...month, price]) / usual : 1;
  const calm = times > 0 ? 50 - 50 * Math.log2(times) : 100;

  // At its highest of a year is all greed, and half of it all fear.
  const distance = Math.min(0, (price / Math.max(...year) - 1) * 100);

  const parts = {
    trend: { value: trend, score: clamp(50 + trend * 2) },
    breadth: { value: breadth, score: breadth },
    calm: { value: times * 100, score: clamp(calm) },
    distance: { value: distance, score: clamp(100 + distance * 2) },
  };
  const score = MOOD_PARTS.reduce((sum, id) => sum + parts[id].score, 0) / MOOD_PARTS.length;
  return { score, parts };
}
