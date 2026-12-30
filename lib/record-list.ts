import type { ListedCoin } from "@/lib/market";

/** Where anyone sees how far the largest coins are below the most they ever cost. */
export const RECORDS = "/market/records";
/** How many of the largest coins are there. */
export const RECORD_COINS = 100;

export interface RecordCoin extends Pick<ListedCoin, "contract" | "symbol" | "name"> {
  id: string;
  price: number;
  /** The most it ever cost, in dollars, and when. Never less than what it costs now. */
  high: number;
  highAt: string;
}

export interface RecordList {
  /** The largest first. */
  data: RecordCoin[];
  fetchedAt: number;
}

/** How far it is below its record, in percent: 0 at the record, and -50 at half of it. */
export const belowRecord = ({ price, high }: Pick<RecordCoin, "price" | "high">) =>
  (price / high - 1) * 100;

/** What it would have to rise to be back there, in percent. At half of it that is 100. */
export const backToRecord = ({ price, high }: Pick<RecordCoin, "price" | "high">) =>
  (high / price - 1) * 100;

/** Half of the coins are further below their record than this, in percent. */
export function middleBelow(coins: RecordCoin[]): number {
  const all = coins.map(belowRecord).sort((a, b) => a - b);
  const middle = Math.floor(all.length / 2);
  return all.length % 2 === 1 ? all[middle] : (all[middle - 1] + all[middle]) / 2;
}
