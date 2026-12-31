import { type CoinTrades, findSwaps, stepByStep, type Swap } from "@/lib/swaps";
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
  /** They were given away, where a gift isn't like any other sale. */
  isGift?: boolean;
  /** Nobody wrote that move down. Folioheron only concludes it from the sale. */
  isAssumed?: boolean;
  /** Which of the UK's rules the cost comes from. */
  rule?: "same day" | "30 days" | "pool";
  /** For France, where a sale costs a part of what all coins cost. */
  whole?: {
    /** What all coins were worth just before, and what they had cost. */
    worth: number;
    paid: number;
    /** The contracts of coins that nobody has a price of for that day. */
    unpriced: string[];
    /** More was sold than was bought, so not all of what the coins cost is known. */
    isShort: boolean;
  };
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

const DAY_MS = 24 * 60 * 60 * 1000;
/** Portugal counts days, also in a leap year. */
const PORTUGAL_DAYS = 365;

/**
 * The first day coins count as kept for long in a country, which is a day after the year is over.
 * Null in Spain, which doesn't look at that.
 */
export function oldFrom(boughtOn: string, method: LotMethod | "first" = "first"): string | null {
  if (method === "spain") return null;
  if (method !== "portugal") return longFrom(boughtOn);
  return new Date(Date.parse(boughtOn) + PORTUGAL_DAYS * DAY_MS).toISOString().slice(0, 10);
}

/** Whether coins were kept for long, which mostly is for more than a year. */
export function isLongTerm(
  boughtOn: string,
  soldOn: string,
  method: LotMethod | "first" = "first"
): boolean {
  const from = oldFrom(boughtOn, method);
  return from !== null && soldOn >= from;
}

const cents = (usd: number) => Math.round(usd * 100) / 100;

/** From this day on the IRS looks at each wallet or account on its own. Before, at all together. */
const PLACES_APART_SINCE = "2025-01-01";
/** For countries that always did, and for Spain, which never does. */
const ALWAYS = "";
const NEVER = "9999";
const apartSince = (method: LotMethod | "first") =>
  method === "first" ? PLACES_APART_SINCE : method === "spain" ? NEVER : ALWAYS;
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
export const matchSales = <Coin>(
  coin: Coin,
  trades: Purchase[],
  moves: Move[] = [],
  method: LotMethod | "first" = "first"
) => walk(coin, trades, moves, method).sold.filter((lot) => isTaxed(lot, method));

/**
 * Giving coins away isn't a sale in these countries, though the coins are gone. Spain does tax what
 * they gained, and leaves out a loss (articles 34 and 33.5.c of its income tax law). For Canada, the
 * UK and Brazil, which count at an average, a gift is a sale like any other, as it is in Australia.
 */
const isTaxed = (lot: SoldLot<unknown>, method: LotMethod | "first") =>
  !lot.isGift ||
  method === "australia" ||
  (method === "spain" && (lot.gainUsd === null || lot.gainUsd > 0));

/** Coins that were bought together and weren't sold yet, with what each of them cost. */
export interface OpenLot {
  boughtOn: string;
  amount: number;
  each: number;
}

/** The purchases that are left after all sales, the earliest first. */
export const openLots = (
  trades: Purchase[],
  moves: Move[] = [],
  method: LotMethod | "first" = "first"
): OpenLot[] => walk(null, trades, moves, method).lots.map(toOpenLot);

const toOpenLot = ({ boughtOn, left, each }: Lot): OpenLot => ({ boughtOn, amount: left, each });

function walk<Coin>(coin: Coin, trades: Purchase[], moves: Move[], method: LotMethod | "first") {
  const book = openBook(coin, moves, method);
  const sold = inOrder(trades).flatMap((trade) => {
    if (trade.kind === "SELL") return book.sell(trade);
    book.buy(trade);
    return [];
  });
  return { sold, lots: book.lots() };
}

/** The purchases of one coin that are left, from which sales take what they need, day by day. */
function openBook<Coin>(coin: Coin, moves: Move[], method: LotMethod | "first") {
  let lots: Lot[] = [];
  const waiting = [...moves].sort((a, b) => a.day.localeCompare(b.day));
  // Within a day coins are bought first, then moved, then sold.
  const moveUntil = (trade: Purchase) => {
    const isBefore = ({ day }: Move) =>
      trade.kind === "SELL" ? day <= trade.boughtOn : day < trade.boughtOn;
    while (waiting.length > 0 && isBefore(waiting[0])) lots = moveLots(lots, waiting.shift()!);
  };
  /** They cost what was paid, unless they took over the cost of other coins. */
  const buy = (trade: Purchase, cost = trade.paidUsd) => {
    moveUntil(trade);
    const { boughtOn, amount } = trade;
    const place = trade.place ?? undefined;
    lots.push({ boughtOn, left: amount, each: cost / amount, place, origin: place });
  };
  const sell = (trade: Purchase): SoldLot<Coin>[] => {
    moveUntil(trade);
    const each = trade.paidUsd / trade.amount;
    const place = trade.place ?? undefined;
    const soldOn = trade.boughtOn;
    const parts: SoldLot<Coin>[] = [];
    const gift = trade.spentAs === "gift" && { isGift: true };
    let rest = trade.amount;
    const isApart = place !== undefined && soldOn >= apartSince(method);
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
        isLong: isLongTerm(lot.boughtOn, soldOn, method),
        ...gift,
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
      parts.push({
        coin,
        amount: rest,
        soldOn,
        receivedUsd,
        ...unknown,
        ...gift,
        ...(place && { place }),
      });
    }
    // The lines of a sale have to add up to what it brought in, to the cent.
    const last = parts[parts.length - 1];
    const others = parts.slice(0, -1).reduce((sum, p) => sum + p.receivedUsd, 0);
    last.receivedUsd = cents(cents(trade.paidUsd) - others);
    for (const part of parts) {
      if (part.costUsd !== null) part.gainUsd = cents(part.receivedUsd - part.costUsd);
    }
    return parts;
  };
  return { buy, sell, lots: () => lots };
}

/** Coins with everything that happened to them. */
export interface CoinBook<Coin> extends CoinTrades<Coin> {
  moves?: Move[];
}

/**
 * What was sold of all coins, the way Portugal counts it. Giving one coin for another isn't a sale
 * there: the new coin costs what the old one did, and its days begin again. When nobody knows what
 * the old one cost, it counts as a sale after all, and the new coin costs what it was worth.
 */
export function matchPortugal<Coin extends { contract: string }>(coins: CoinBook<Coin>[]) {
  const books = new Map(
    coins.map(({ coin, moves }) => [coin.contract, openBook(coin, moves ?? [], "portugal")])
  );
  const bookOf = ({ contract }: Coin) => books.get(contract)!;
  const sold: SoldLot<Coin>[] = [];
  const swaps: Swap<Coin>[] = [];
  for (const step of stepByStep(coins, findSwaps(coins))) {
    if (step.kind === "buy") bookOf(step.coin).buy(step.trade);
    else if (step.kind === "sell") sold.push(...bookOf(step.coin).sell(step.trade));
    else if (step.kind === "swap") {
      const { day, from, to } = step;
      const parts = bookOf(from.coin).sell(from.trade);
      if (parts.some((part) => part.costUsd === null)) {
        sold.push(...parts);
        bookOf(to.coin).buy(to.trade);
      } else {
        swaps.push({ day, from, to });
        bookOf(to.coin).buy(to.trade, addUpLots(parts).costUsd);
      }
    }
  }
  const lots = new Map(
    [...books].map(([contract, book]) => [contract, book.lots().map(toOpenLot)])
  );
  return { sold: sold.filter((lot) => isTaxed(lot, "portugal")), swaps, lots };
}

/**
 * How the cost of what was sold is counted: the coins bought first, the average of all, or the way
 * a country of its own does it.
 */
export const TAX_METHODS = [
  "first",
  "average",
  "uk",
  "germany",
  "australia",
  "spain",
  "france",
  "portugal",
  "brazil",
] as const;
export type TaxMethod = (typeof TAX_METHODS)[number];

/** Those where the coins bought first go first, and that aren't the United States. */
const LOT_METHODS = ["germany", "australia", "spain", "portugal"] as const;
export type LotMethod = (typeof LOT_METHODS)[number];
export const isLotMethod = (method: TaxMethod): method is LotMethod =>
  LOT_METHODS.some((own) => own === method);

/** The money each country wants its taxes in. */
export const METHOD_CURRENCY: Record<TaxMethod, string> = {
  first: "USD",
  average: "CAD",
  uk: "GBP",
  germany: "EUR",
  australia: "AUD",
  spain: "EUR",
  france: "EUR",
  portugal: "EUR",
  brazil: "BRL",
};

/**
 * Those with limits in their own money, or rules that only make sense in it. A report in another
 * would say something else.
 */
export const isOwnMoneyOnly = (method: TaxMethod) =>
  isLotMethod(method) || method === "france" || method === "brazil";

export const readMethod = (value: unknown): TaxMethod =>
  TAX_METHODS.find((method) => method === value) ?? "first";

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

const UK_DAYS = 30;

/**
 * What was sold of one coin, matched the way HMRC describes in its Cryptoassets Manual from
 * CRYPTO22200 on: with what was bought the same day, then with what was bought in the 30 days
 * after, where the earliest sale and the earliest purchase go first, and then with the average of
 * everything else. All sales of a day are one, and so are all purchases.
 */
export function matchUk<Coin>(coin: Coin, trades: Purchase[]): SoldLot<Coin>[] {
  const days = new Map<string, { bought: number; cost: number; sold: number; received: number }>();
  for (const { kind, boughtOn, amount, paidUsd } of trades) {
    const day = days.get(boughtOn) ?? { bought: 0, cost: 0, sold: 0, received: 0 };
    if (kind === "BUY") {
      day.bought += amount;
      day.cost += paidUsd;
    } else {
      day.sold += amount;
      day.received += paidUsd;
    }
    days.set(boughtOn, day);
  }
  const list = [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, sums]) => ({
      day,
      ...sums,
      buysLeft: sums.bought,
      salesLeft: sums.sold,
      parts: [] as Array<Pick<SoldLot<Coin>, "amount" | "boughtOn" | "costUsd" | "rule">>,
    }));
  type Day = (typeof list)[number];

  const match = (sale: Day, purchase: Day, rule: "same day" | "30 days") => {
    const amount = Math.min(sale.salesLeft, purchase.buysLeft);
    if (amount <= 0) return;
    const costUsd = cents((purchase.cost * amount) / purchase.bought);
    sale.parts.push({ amount, boughtOn: purchase.day, costUsd, rule });
    // What is left after 0.1 + 0.2 - 0.3 isn't a coin.
    const rest = (left: number, all: number) => (isSpeck(left - amount, all) ? 0 : left - amount);
    sale.salesLeft = rest(sale.salesLeft, sale.sold);
    purchase.buysLeft = rest(purchase.buysLeft, purchase.bought);
  };
  for (const day of list) match(day, day, "same day");
  for (const sale of list) {
    const isSoon = ({ day }: Day) =>
      day > sale.day && Date.parse(day) - Date.parse(sale.day) <= UK_DAYS * DAY_MS;
    for (const purchase of list.filter(isSoon)) match(sale, purchase, "30 days");
  }

  let pool = 0;
  let poolCost = 0;
  return list.flatMap((day) => {
    if (day.buysLeft > 0) {
      pool += day.buysLeft;
      poolCost += (day.cost * day.buysLeft) / day.bought;
    }
    if (day.salesLeft > 0) {
      const isAll = day.salesLeft >= pool || isSpeck(pool - day.salesLeft, pool);
      const known = isSpeck(day.salesLeft - pool, day.sold)
        ? day.salesLeft
        : Math.min(day.salesLeft, pool);
      if (pool > 0) {
        const cost = isAll ? poolCost : (poolCost * known) / pool;
        day.parts.push({ amount: known, boughtOn: null, costUsd: cents(cost), rule: "pool" });
        pool = isAll ? 0 : pool - known;
        poolCost = isAll ? 0 : poolCost - cost;
      }
      const rest = pool > 0 || known >= day.salesLeft ? 0 : day.salesLeft - known;
      if (rest > 0) day.parts.push({ amount: rest, boughtOn: null, costUsd: null });
    }
    // The lines of a day have to add up to what its sales brought in, to the cent.
    let left = cents(day.received);
    return day.parts.map((part, i) => {
      const isLast = i === day.parts.length - 1;
      const receivedUsd = isLast ? left : cents((day.received * part.amount) / day.sold);
      left = cents(left - receivedUsd);
      const gainUsd = part.costUsd === null ? null : cents(receivedUsd - part.costUsd);
      return { coin, ...part, soldOn: day.day, receivedUsd, gainUsd, isLong: null };
    });
  });
}

/** How many sales there were for the UK, where all of one coin on one day are one. */
export const countDisposals = (lots: SoldLot<{ contract: string }>[]) =>
  new Set(lots.map((lot) => `${lot.coin.contract} ${lot.soldOn}`)).size;

/** The gains and losses of a year apart, as the UK asks for both. */
export function splitGains(lots: SoldLot<{ contract: string }>[]) {
  const sales = new Map<string, number>();
  for (const { coin, soldOn, gainUsd } of lots) {
    const key = `${coin.contract} ${soldOn}`;
    sales.set(key, (sales.get(key) ?? 0) + (gainUsd ?? 0));
  }
  const sum = (sign: number) =>
    cents([...sales.values()].reduce((total, gain) => total + Math.max(0, sign * gain), 0));
  return { gainsUsd: sum(1), lossesUsd: sum(-1) };
}

/** The day a tax year begins, and what goes between its two years, where it isn't January 1. */
const YEAR_STARTS: Partial<Record<TaxMethod, { from: string; between: string }>> = {
  uk: { from: "04-06", between: "/" },
  australia: { from: "07-01", between: "–" },
};

/** The tax year a day is in. One that begins later than January is named after that first year. */
export function taxYearOf(day: string, method: TaxMethod = "first"): number {
  const year = Number(day.slice(0, 4));
  return day.slice(5) < (YEAR_STARTS[method]?.from ?? "") ? year - 1 : year;
}

/** As people there write it: 2025/26 for the UK, and 2025–26 for Australia. */
export function nameTaxYear(year: number, method: TaxMethod) {
  const between = YEAR_STARTS[method]?.between;
  return between ? `${year}${between}${String((year + 1) % 100).padStart(2, "0")}` : String(year);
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
  wanted: number | null,
  method: TaxMethod = "first"
): TaxReport<Coin> {
  const yearOf = (day: string) => taxYearOf(day, method);
  const days = [...allLots.map((l) => l.soldOn), ...allRewards.map((r) => r.day)];
  const years = [...new Set(days.map(yearOf))].sort((a, b) => b - a);
  const year =
    wanted !== null && years.includes(wanted)
      ? wanted
      : (years[0] ?? yearOf(new Date().toISOString().slice(0, 10)));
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
  bank: "Each amount is turned from US dollars into {0} at the rate of its own day from the {1}. On days without one, the last rate before it counts. For days before the first rate we have from it, it is an average of several central banks.",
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
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. A large gift can need a Form 709.",
  "This is a record to help you, not tax advice.",
];

export const AVERAGE_NOTES = [
  "Each coin you sell counts as costing the average of all you had of it that day, wherever it was. Buying more changes the average, and selling doesn't.",
  "Canada works this way. The United Kingdom has rules of its own, which you can choose above. Other countries differ, so check which method yours wants.",
  "Canada also doesn't count a loss right away when you buy the same coin within 30 days before or after the sale. Folioheron lists such sales, but still counts the loss in full.",
  "Years run from January to December. A few countries have a tax year of their own.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Giving coins away counts as a sale in Canada too, for what they were worth that day. A gift to your husband or wife can be different.",
  "This is a record to help you, not tax advice.",
];

export const UK_NOTES = [
  "Each coin you sell is matched with those you bought the same day, then with those you bought in the 30 days after, and then with all the others at their average cost. This is what HMRC asks for.",
  "So buying a coin again within 30 days of selling it changes what that sale made.",
  "The tax year runs from April 6 to April 5. 2025/26 is the one that began on April 6, 2025.",
  "For 2026/27 the first £3,000 of all your gains together is tax-free. You may have to report what you sold even when you owe nothing, so check gov.uk.",
  "A loss only counts once you report it to HMRC. You have up to four years after the end of the tax year for that.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Giving coins away counts as a sale too, for what they were worth that day. A gift to your husband, wife, civil partner or a charity doesn't, so leave those out.",
  "This is a record to help you, not tax advice.",
];

export const GERMANY_NOTES = [
  "Coins you kept for more than a year are tax-free in Germany, and a loss on them doesn't count either. For the others, all of the gain is taxed like your salary.",
  "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. From €1,000 on, all of it is. Until 2023 that was €600. It is one limit for everything you sold privately, not only coins.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. The average cost is allowed too, if you stay with it for that wallet.",
  "Rewards and staking are taxed apart from this, unless they stay under €256 in a year. Coins you got that way have a year of their own, from the day they came in.",
  "A loss comes off gains of the same kind only, of this year or another. For that it has to be in your tax return.",
  "The finance ministry proposed in September 2026 to tax coins bought from 2027 on however long you keep them. That wasn't law at the end of December 2026, so check it before you sell.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale in Germany. Gift tax is something else, and can apply to a large gift.",
  "This is a record to help you, not tax advice.",
];

export const AUSTRALIA_NOTES = [
  "Half of the gain on coins you kept for at least 12 months doesn't count, without the day you bought and the day you sold. That is for people who live in Australia for tax.",
  "Losses come off first, before that half is taken. Here they come off gains without a discount first, as that lowers your tax the most.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. You may choose other ones when your records show which coins you sold.",
  "The tax year runs from July 1 to June 30. 2025–26 is the one that began on July 1, 2025.",
  "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This report doesn't know those new rules yet.",
  "The ATO can refuse a loss when you sell a coin and soon buy it back only for the tax.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Giving coins away counts as a sale too, for what they were worth that day.",
  "This is a record to help you, not tax advice.",
];

export const SPAIN_NOTES = [
  "The coins you bought first count as sold first, wherever they are. Spain takes all your wallets and exchanges together.",
  "How long you kept a coin doesn't matter. What you gain in a year goes with your savings income, taxed at 19% up to €6,000, 21% up to €50,000, 23% up to €200,000, and more above that.",
  "Losses come off gains of the same year first, then off up to a quarter of your interest, dividends and staking. What is left counts in the next four years.",
  "Buying a coin back soon after selling it at a loss can delay that loss. It isn't clear which waiting time goes for coins, two months or a year, so ask before you count on it.",
  "Staking counts as savings income in the year it came in. Coins someone gave you for free count apart from that.",
  "If your coins at foreign exchanges were worth more than €50,000 at the end of the year, you may have to report them on form 721.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Giving coins away counts when they had gained, for what they were worth that day. A loss on a gift doesn't count, so it isn't here.",
  "This is a record to help you, not tax advice.",
];

/** How swaps are found, for the countries that don't tax them. */
export const SWAP_NOTE =
  "Folioheron takes a sale and a purchase of about the same value on the same day as a swap. Check the list of swaps: if you had money in between, that sale does count.";
/** The other way around: imports only write down the coin that was sold. */
export const DOLLAR_COIN_NOTE =
  "Swapping a coin for a dollar coin such as USDC isn't taxed either. If only the sale is written down, it counts here as if you got money, so write down the purchase of the dollar coin too.";

export const FRANCE_NOTES = [
  "France looks at all your coins as one. A sale costs the part of everything you paid that it is of everything your coins were worth just before.",
  "So every coin you own has to be written down, wherever it is. A missing one makes the result wrong.",
  "Swapping one coin for another isn't taxed. Selling for money, or paying with a coin, is.",
  SWAP_NOTE,
  DOLLAR_COIN_NOTE,
  "When all your sales of a year bring in €305 or less together, none of it is taxed. Above that, the whole gain is taxed at 31.4% since 2026, or like your other income if you choose that.",
  "A loss only comes off gains of the same year. What is left is lost.",
  "The gains go on form 2086, line by line, and the result on form 2042 C. Accounts at foreign exchanges go on form 3916-bis.",
  "What your coins were worth goes by their price around noon on the day of the sale.",
  "Giving coins away isn't taxed as a sale. Those coins do take their part of what everything cost with them. Gift tax is something else.",
  "This is a record to help you, not tax advice.",
];

export const PORTUGAL_NOTES = [
  "Coins you kept for 365 days or more are tax-free in Portugal, and a loss on them doesn't count either. For the others, the gain of the year is taxed at 28%, or like your other income if you choose that.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own.",
  "Swapping one coin for another isn't taxed. The new coin takes over what the old one cost, and its 365 days begin again.",
  SWAP_NOTE,
  DOLLAR_COIN_NOTE,
  "Losses come off gains of the same year. What is left only counts in the next five years if you choose to have them taxed like your other income.",
  "The 365 days don't help when the exchange or the buyer is in a country without a tax agreement with Portugal.",
  "Staking paid in coins is usually only taxed when you sell those. Here they cost what they were worth on the day they came in, so ask how to report them.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. Stamp duty can apply to whoever gets them.",
  "This is a record to help you, not tax advice.",
];

export const BRAZIL_NOTES = [
  "Each coin you sell counts as costing the average of all you had of it that day, in reais, wherever it was.",
  "In a month in which all your sales together bring in R$35,000 or less, no gain is taxed. Above that, all gains of that month are, at 15% up to R$5 million and more above it.",
  "The tax is due by the last working day of the next month, with a DARF under code 1897.",
  "A loss doesn't come off gains, so each sale that made something counts in full.",
  "All of this is for coins at an exchange in Brazil or in your own wallet. For coins at an exchange abroad there is no R$35,000: their gains are taxed at 15% once a year, after losses abroad.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Giving coins away counts as a sale too, for what they were worth that day. When a gift is declared at what the coins cost you there may be no gain, so ask how to report it.",
  "This is a record to help you, not tax advice.",
];

/** What to know before using a report, by the way its cost is counted. */
export const METHOD_NOTES: Record<TaxMethod, string[]> = {
  first: TAX_NOTES,
  average: AVERAGE_NOTES,
  uk: UK_NOTES,
  germany: GERMANY_NOTES,
  australia: AUSTRALIA_NOTES,
  spain: SPAIN_NOTES,
  france: FRANCE_NOTES,
  portugal: PORTUGAL_NOTES,
  brazil: BRAZIL_NOTES,
};
