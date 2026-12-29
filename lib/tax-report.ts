import { inOrder, isSpeck, type Move, type Purchase } from "@/lib/position";

/** Coins that were bought together and sold together: one line of the US Form 8949. */
export interface SoldLot<Coin> {
  coin: Coin;
  amount: number;
  /** Null when no purchase before the sale is written down. */
  boughtOn: string | null;
  soldOn: string;
  receivedUsd: number;
  costUsd: number | null;
  gainUsd: number | null;
  /** Kept for more than a year. Null when nobody knows. */
  isLong: boolean | null;
  /** The wallet or exchange they were sold in, when that is known. */
  place?: string;
  /** Where they were bought, when that was somewhere else. They must have been moved. */
  movedFrom?: string;
  /** Nobody wrote that move down. Folioheron only concludes it from the sale. */
  isAssumed?: boolean;
}

/**
 * The first day coins count as kept for more than a year, the way the IRS counts: from the day
 * after they were bought up to and including the day they were sold.
 */
export function longFrom(boughtOn: string): string {
  const [year, month, day] = boughtOn.split("-").map(Number);
  const from = new Date(Date.UTC(year, month - 1, day + 1));
  from.setUTCFullYear(from.getUTCFullYear() + 1);
  return from.toISOString().slice(0, 10);
}

/** Whether coins were kept for more than a year. */
export const isLongTerm = (boughtOn: string, soldOn: string) => soldOn >= longFrom(boughtOn);

const cents = (usd: number) => Math.round(usd * 100) / 100;

/** From this day on the IRS looks at each wallet or account on its own. Before, at all together. */
const PLACES_APART_SINCE = "2025-01-01";
const samePlace = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Coins that were bought together and are in one place. */
interface Lot {
  boughtOn: string;
  left: number;
  each: number;
  place?: string;
  /** Where they were bought. */
  origin?: string;
}

/**
 * The lots after a move: the coins bought first go first, from the place they left, and after that
 * from purchases without a place. More than there is of those can't be moved.
 */
function moveLots(lots: Lot[], { amount, from, to }: Move): Lot[] {
  let rest = amount;
  const after = new Map<Lot, Lot[]>();
  const leaving = [
    ...lots.filter((l) => l.place && samePlace(l.place, from)),
    ...lots.filter((l) => !l.place),
  ];
  for (const lot of leaving) {
    if (rest <= 0 || isSpeck(rest, amount)) break;
    // What the network took for the move can leave a speck behind.
    const isAll = rest >= lot.left || isSpeck(lot.left - rest, lot.left);
    const part = isAll ? lot.left : rest;
    rest -= part;
    const moved = { ...lot, left: part, place: to };
    after.set(lot, isAll ? [moved] : [moved, { ...lot, left: lot.left - part }]);
  }
  return lots.flatMap((lot) => after.get(lot) ?? [lot]);
}

/**
 * What was sold of one coin, where the coins that were bought first are sold first. That goes for
 * each wallet or exchange on its own. When one sells more than was bought there, the rest must
 * have come from elsewhere: first from purchases without a place, then from other places.
 * Coins that were moved keep the day they were bought and what they cost.
 */
export const matchSales = <Coin>(coin: Coin, trades: Purchase[], moves: Move[] = []) =>
  walk(coin, trades, moves).sold;

/** Coins that were bought together and weren't sold yet, with what each of them cost. */
export interface OpenLot {
  boughtOn: string;
  amount: number;
  each: number;
}

/** The purchases that are left after all sales, the earliest first. */
export const openLots = (trades: Purchase[], moves: Move[] = []): OpenLot[] =>
  walk(null, trades, moves).lots.map(({ boughtOn, left, each }) => ({
    boughtOn,
    amount: left,
    each,
  }));

function walk<Coin>(coin: Coin, trades: Purchase[], moves: Move[]) {
  let lots: Lot[] = [];
  const sold: SoldLot<Coin>[] = [];
  const waiting = [...moves].sort((a, b) => a.day.localeCompare(b.day));
  for (const trade of inOrder(trades)) {
    // Within a day coins are bought first, then moved, then sold.
    const isBefore = ({ day }: Move) =>
      trade.kind === "SELL" ? day <= trade.boughtOn : day < trade.boughtOn;
    while (waiting.length > 0 && isBefore(waiting[0])) lots = moveLots(lots, waiting.shift()!);
    const each = trade.paidUsd / trade.amount;
    const place = trade.place ?? undefined;
    if (trade.kind === "BUY") {
      lots.push({ boughtOn: trade.boughtOn, left: trade.amount, each, place, origin: place });
      continue;
    }
    const soldOn = trade.boughtOn;
    const parts: SoldLot<Coin>[] = [];
    let rest = trade.amount;
    const isApart = place !== undefined && soldOn >= PLACES_APART_SINCE;
    const nextLot = () =>
      (isApart &&
        (lots.find((l) => l.place && samePlace(l.place, place)) ?? lots.find((l) => !l.place))) ||
      lots[0];
    while (rest > 0 && lots.length > 0) {
      const lot = nextLot();
      const amount = isSpeck(Math.abs(rest - lot.left), rest) ? rest : Math.min(rest, lot.left);
      parts.push({
        coin,
        amount,
        boughtOn: lot.boughtOn,
        soldOn,
        receivedUsd: cents(amount * each),
        costUsd: cents(amount * lot.each),
        gainUsd: null,
        isLong: isLongTerm(lot.boughtOn, soldOn),
        ...(place && { place }),
        ...(place && lot.origin && !samePlace(lot.origin, place) && { movedFrom: lot.origin }),
        ...(place && lot.place && !samePlace(lot.place, place) && { isAssumed: true }),
      });
      rest -= amount;
      lot.left -= amount;
      if (lot.left <= 0 || isSpeck(lot.left, amount)) lots.splice(lots.indexOf(lot), 1);
    }
    if (rest > 0 && !isSpeck(rest, trade.amount)) {
      const receivedUsd = cents(rest * each);
      const unknown = { boughtOn: null, costUsd: null, gainUsd: null, isLong: null };
      parts.push({ coin, amount: rest, soldOn, receivedUsd, ...unknown, ...(place && { place }) });
    }
    // The lines of a sale have to add up to what it brought in, to the cent.
    const last = parts[parts.length - 1];
    const others = parts.slice(0, -1).reduce((sum, p) => sum + p.receivedUsd, 0);
    last.receivedUsd = cents(cents(trade.paidUsd) - others);
    for (const part of parts) {
      if (part.costUsd !== null) part.gainUsd = cents(part.receivedUsd - part.costUsd);
    }
    sold.push(...parts);
  }
  return { sold, lots };
}

/** How the cost of what was sold is counted: the coins bought first, or the average of all. */
export const TAX_METHODS = ["first", "average"] as const;
export type TaxMethod = (typeof TAX_METHODS)[number];

export const readMethod = (value: unknown): TaxMethod =>
  value === "average" ? "average" : "first";

/**
 * What was sold of one coin, where each cost the average of all that were there. It doesn't matter
 * where they were or how long they were kept, so nothing is long-term or short-term.
 */
export function matchAverage<Coin>(coin: Coin, trades: Purchase[]): SoldLot<Coin>[] {
  const sold: SoldLot<Coin>[] = [];
  let left = 0;
  let cost = 0;
  for (const { kind, boughtOn: day, amount, paidUsd, place } of inOrder(trades)) {
    if (kind === "BUY") {
      left += amount;
      cost += paidUsd;
      continue;
    }
    const base = { coin, boughtOn: null, soldOn: day, isLong: null, ...(place && { place }) };
    const isAll = isSpeck(amount - left, amount);
    const known = isAll ? amount : left;
    const receivedUsd = cents(isAll ? paidUsd : (paidUsd * known) / amount);
    if (known > 0) {
      // Selling a speck more than there is still sells no more than what it cost.
      const costOfThese = known >= left ? cost : (cost * known) / left;
      const costUsd = cents(costOfThese);
      const gainUsd = cents(receivedUsd - costUsd);
      sold.push({ ...base, amount: known, receivedUsd, costUsd, gainUsd });
      left -= known;
      cost -= costOfThese;
      if (isSpeck(left, known)) left = cost = 0;
    }
    if (!isAll) {
      const rest = cents(cents(paidUsd) - (known > 0 ? receivedUsd : 0));
      const unknown = { costUsd: null, gainUsd: null };
      sold.push({ ...base, amount: amount - known, receivedUsd: rest, ...unknown });
    }
  }
  return sold;
}

/** Coins that came in as a reward, with what they were worth that day. */
export interface Reward<Coin> {
  coin: Coin;
  day: string;
  amount: number;
  usd: number;
}

export const listRewards = <Coin>(coin: Coin, trades: Purchase[]): Reward<Coin>[] =>
  trades
    .filter((t) => t.isReward)
    .map(({ boughtOn, amount, paidUsd }) => ({ coin, day: boughtOn, amount, usd: cents(paidUsd) }));

/** The rewards of each coin together, the most valuable first. */
export function addUpRewards<Coin extends { contract: string }>(rewards: Reward<Coin>[]) {
  const coins = new Map<string, { coin: Coin; amount: number; usd: number; times: number }>();
  for (const { coin, amount, usd } of rewards) {
    const sum = coins.get(coin.contract) ?? { coin, amount: 0, usd: 0, times: 0 };
    sum.amount += amount;
    sum.usd = cents(sum.usd + usd);
    sum.times++;
    coins.set(coin.contract, sum);
  }
  return [...coins.values()].sort((a, b) => b.usd - a.usd);
}

export interface TaxTotal {
  receivedUsd: number;
  costUsd: number;
  gainUsd: number;
}

/** Several lines together. The cost and gain leave out lines where nobody knows them. */
export function addUpLots(lots: SoldLot<unknown>[]): TaxTotal {
  const sum = (pick: (lot: SoldLot<unknown>) => number | null) =>
    cents(lots.reduce((total, lot) => total + (pick(lot) ?? 0), 0));
  return {
    receivedUsd: sum((l) => l.receivedUsd),
    costUsd: sum((l) => l.costUsd),
    gainUsd: sum((l) => l.gainUsd),
  };
}

export interface TaxReport<Coin> {
  /** The years something was sold in or rewards came in, the latest first. */
  years: number[];
  year: number;
  /** What was sold that year, the earliest first. */
  lots: SoldLot<Coin>[];
  /** What came in as a reward that year, the earliest first. */
  rewards: Reward<Coin>[];
}

/** The sales and rewards of one year. Without a year, or with one that had neither, the latest. */
export function reportYear<Coin>(
  allLots: SoldLot<Coin>[],
  allRewards: Reward<Coin>[],
  wanted: number | null
): TaxReport<Coin> {
  const yearOf = (day: string) => Number(day.slice(0, 4));
  const days = [...allLots.map((l) => l.soldOn), ...allRewards.map((r) => r.day)];
  const years = [...new Set(days.map(yearOf))].sort((a, b) => b - a);
  const year =
    wanted !== null && years.includes(wanted) ? wanted : (years[0] ?? new Date().getUTCFullYear());
  const lots = allLots
    .filter((lot) => yearOf(lot.soldOn) === year)
    .sort((a, b) => a.soldOn.localeCompare(b.soldOn));
  const rewards = allRewards
    .filter((reward) => yearOf(reward.day) === year)
    .sort((a, b) => a.day.localeCompare(b.day));
  return { years, year, lots, rewards };
}

/** Said with a report in dollars at the average cost, as no country with dollars works that way. */
export const DOLLAR_NOTE =
  "All amounts are in US dollars. Your country probably wants them in its own money, at the rate of each day.";
export const RATE_NOTES = {
  bank: "Each amount is turned from US dollars into {0} at the rate of its own day from the {1}. On days without one, the last rate before it counts. Before that bank published daily rates, it is an average of several central banks.",
  average:
    "Each amount is turned from US dollars into {0} at the rate of its own day, an average of what several central banks published. Some countries want the rate of their own tax office instead.",
};

export const TAX_NOTES = [
  "The coins you bought first count as sold first. Coins kept for more than a year are long-term.",
  "Since 2025 the IRS wants this worked out for each wallet or account on its own. Folioheron does that with the wallet or exchange written with each purchase and sale. Without one, and for sales before 2025, it takes all your coins of a kind together.",
  "When you sold more in a place than you bought there, Folioheron takes the rest from the coins you bought first elsewhere, as if you had moved them. The report says where it did. Write your moves down under Purchases and sales, and it uses those.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Rewards and staking usually count as income in the year they came in, for what they were worth that day. That is also what they cost when you sell them.",
  "Which box to tick on Form 8949 depends on whether you got a Form 1099-DA from your exchange. Compare the amounts with that form.",
  "This is a record to help you, not tax advice.",
];

export const AVERAGE_NOTES = [
  "Each coin you sell counts as costing the average of all you had of it that day, wherever it was. Buying more changes the average, and selling doesn't.",
  "Canada works this way. The United Kingdom mostly does, but coins you buy the same day or in the 30 days after a sale come first there. Other countries differ, so check which method yours wants.",
  "Canada also doesn't count a loss right away when you buy the same coin within 30 days before or after the sale. Folioheron lists such sales, but still counts the loss in full.",
  "Years run from January to December. A few countries, such as the United Kingdom, have a tax year of their own.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "This is a record to help you, not tax advice.",
];
