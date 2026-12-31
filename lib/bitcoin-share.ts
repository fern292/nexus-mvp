export const BITCOIN_SHARE = "/market/bitcoin-share";
export const SHARE_DAYS = 365;
/** Stretches over which the other coins are compared with Bitcoin, in days. */
export const STRETCHES = [30, 90, 365] as const;
/** The one the answer goes by. */
export const ANSWER_DAYS = 90;

/** A coin with its price on each day, the last of which is now. */
export interface ShareCoin {
  /** What all of its coins are worth now. */
  marketCap: number;
  line: Array<number | undefined>;
}

export interface ShareOfDays {
  /** Bitcoin's part of what these coins are worth together, in percent. */
  now: number;
  past: Array<{ day: string; share: number }>;
  /** How many coins Bitcoin is compared with. */
  others: number;
  /** How many of them did better than Bitcoin, for each of the stretches. */
  better: Array<{ days: number; count: number; share: number }>;
}

export interface BitcoinShare extends ShareOfDays {
  /** Bitcoin's part of the whole market, with every small coin and stablecoin. */
  ofAll: number | null;
  fetchedAt: number;
}

/** Days at the start that may be missing before a coin counts as too new. */
const LATE = 7;
/** Points of a percent that are no more than noise. */
const SAME = 1;

/** A day without a price has the one before it, and the first days the first one after them. */
function fillIn(line: Array<number | undefined>): number[] | null {
  const first = line.findIndex((p) => p !== undefined);
  const now = line[line.length - 1];
  if (first < 0 || first > LATE || !now) return null;
  let last = line[first]!;
  return line.map((price) => (last = price ?? last));
}

/**
 * How large a part Bitcoin was of the largest coins on each day. Nobody gives away how many coins
 * there were on each of them, so it goes by how many there are now. Coins without a year of
 * prices are left out for all of it, as they would look like money that came in.
 */
export function shareOverTime(
  days: string[],
  bitcoin: ShareCoin,
  others: ShareCoin[]
): ShareOfDays | null {
  const worth = ({ marketCap, line }: ShareCoin) => {
    const prices = fillIn(line);
    return prices && prices.map((price) => (marketCap * price) / prices[prices.length - 1]);
  };
  const own = worth(bitcoin);
  const rest = others.flatMap((coin) => {
    const line = worth(coin);
    return line ? [line] : [];
  });
  if (!own || rest.length === 0) return null;
  const shares = own.map((usd, i) => (usd / rest.reduce((sum, line) => sum + line[i], usd)) * 100);
  const last = own.length - 1;
  return {
    now: shares[last],
    past: days.map((day, i) => ({ day, share: Math.round(shares[i] * 100) / 100 })),
    others: rest.length,
    better: STRETCHES.map((stretch) => {
      const rise = (line: number[]) => line[last] / line[last - stretch];
      return {
        days: stretch,
        count: rest.filter((line) => rise(line) > rise(own)).length,
        share: shares[last - stretch],
      };
    }),
  };
}

export type Direction = "smaller" | "bitcoin" | "same";

/** Which way it went over the last three months. */
export function whichWay({ now, better }: Pick<ShareOfDays, "now" | "better">): Direction {
  const change = now - better.find((b) => b.days === ANSWER_DAYS)!.share;
  return Math.abs(change) < SAME ? "same" : change > 0 ? "bitcoin" : "smaller";
}
