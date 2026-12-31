import { COIN_PREFIX } from "@/lib/tokens";

export const PRACTICE = "/market/practice";

/** What the market list calls it. */
export const BITCOIN = `${COIN_PREFIX}bitcoin`;
/** The pretend dollars everyone starts with. */
export const START_USD = 10_000;
export const MAX_TRADES = 500;
/** Less than this is what rounding leaves behind. */
const SPECK_USD = 0.005;

export interface PracticeTrade {
  kind: "BUY" | "SELL";
  contract: string;
  /** CoinGecko's name for it, for the logo. */
  id: string | null;
  symbol: string;
  name: string;
  amount: number;
  /** What one cost at that moment, in dollars. */
  price: number;
  at: number;
}

export interface Practice {
  startedAt: number;
  /** What Bitcoin cost then, to compare with. Null when that wasn't known. */
  bitcoin: number | null;
  trades: PracticeTrade[];
}

export interface PracticeCoin extends Pick<PracticeTrade, "contract" | "id" | "symbol" | "name"> {
  amount: number;
  costUsd: number;
  /** What one costs now. The last price it was traded at when nobody says. */
  price: number;
  isOldPrice: boolean;
  valueUsd: number;
}

export interface PracticeTotals {
  cash: number;
  coins: PracticeCoin[];
  totalUsd: number;
  /** Null when Bitcoin's price then or now isn't known. */
  bitcoinUsd: number | null;
}

/** A trade before it is made. */
export type Order = Omit<PracticeTrade, "at">;

/** One more trade. The first one starts the clock, and says what Bitcoin cost then. */
export function addTrade(
  known: Practice | null,
  order: Order,
  bitcoin: number | null,
  at = Date.now()
): Practice {
  const { trades, ...start } = known ?? { startedAt: at, bitcoin, trades: [] };
  return { ...start, trades: [...trades, { ...order, at }] };
}

/** What someone has after all their trades, the most valuable first. */
export function workOutPractice(
  { trades, bitcoin }: Practice,
  priceOf: (contract: string) => number | null
): PracticeTotals {
  let cash = START_USD;
  const coins = new Map<string, PracticeCoin>();
  for (const { kind, amount, price, contract, id, symbol, name } of trades) {
    const own = coins.get(contract) ?? {
      ...{ contract, id, symbol, name },
      ...{ amount: 0, costUsd: 0, price, isOldPrice: true, valueUsd: 0 },
    };
    own.price = price;
    if (kind === "BUY") {
      own.amount += amount;
      own.costUsd += amount * price;
      cash -= amount * price;
    } else {
      const sold = Math.min(amount, own.amount);
      own.costUsd -= own.amount > 0 ? (own.costUsd * sold) / own.amount : 0;
      own.amount -= sold;
      cash += sold * price;
    }
    coins.set(contract, own);
  }
  const held = [...coins.values()]
    .map((coin) => {
      const now = priceOf(coin.contract);
      const price = now ?? coin.price;
      return { ...coin, price, isOldPrice: now === null, valueUsd: coin.amount * price };
    })
    .filter((coin) => coin.amount * coin.price >= SPECK_USD)
    .sort((a, b) => b.valueUsd - a.valueUsd);
  const bitcoinNow = priceOf(BITCOIN);
  return {
    // Spending all of it can leave a hair less than nothing.
    cash: Math.abs(cash) < SPECK_USD ? 0 : cash,
    coins: held,
    totalUsd: cash + held.reduce((sum, coin) => sum + coin.valueUsd, 0),
    bitcoinUsd: bitcoin && bitcoinNow ? (START_USD * bitcoinNow) / bitcoin : null,
  };
}

const isPrice = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const isText = (s: unknown): s is string => typeof s === "string" && s.length < 200;

/** What a browser had kept. Null when it is nothing, or not whole. */
export function readPractice(text: string | null): Practice | null {
  try {
    const { startedAt, bitcoin, trades } = JSON.parse(text ?? "") as Partial<Practice>;
    if (!isPrice(startedAt) || !Array.isArray(trades)) return null;
    const isWhole = trades.every(
      (t) =>
        (t.kind === "BUY" || t.kind === "SELL") &&
        [t.contract, t.symbol, t.name].every(isText) &&
        (t.id === null || isText(t.id)) &&
        [t.amount, t.price, t.at].every(isPrice)
    );
    return isWhole ? { startedAt, bitcoin: isPrice(bitcoin) ? bitcoin : null, trades } : null;
  } catch {
    return null;
  }
}
