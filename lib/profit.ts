import { isAmount, readMoney } from "@/lib/had-bought";

export const PROFIT = "/market/profit";

/** What someone pays for a coin and sells it for, all in one currency. */
export interface Trade {
  /** What they pay altogether, with the fee in it. */
  amount: number;
  /** What one coin costs, and what it is sold for. */
  buy: number;
  sell: number;
  /** What the platform keeps of each, in percent. */
  buyFee: number;
  sellFee: number;
}

export interface AskedTrade extends Trade {
  code: string;
}

/** Without a fee in the address. Many platforms take about this much. */
export const USUAL_FEE = 0.5;

/** Selling prices shown next to the one that was asked for, in percent of the buying price. */
export const OTHER_PRICES = [-50, -25, -10, 10, 25, 50, 100];

export const isFee = (percent: number) => percent >= 0 && percent < 100;

/** A number for an address or a field. Small ones would become 1e-7. */
export const plainNumber = (value: number) =>
  value.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 15 });

/** What is left after buying and selling again, and the price at which that is nothing. */
export function workOutProfit({ amount, buy, sell, buyFee, sellFee }: Trade) {
  const kept = 1 - buyFee / 100;
  const paidOut = 1 - sellFee / 100;
  const coins = (amount * kept) / buy;
  const sold = coins * sell;
  const back = sold * paidOut;
  return {
    coins,
    back,
    fees: amount - amount * kept + (sold - back),
    profit: back - amount,
    percent: (back / amount - 1) * 100,
    breakEven: buy / (kept * paidOut),
  };
}

/** An address that opens the same calculation again. */
export const profitPath = (asked: Partial<AskedTrade>) => {
  const { amount, code, buy, sell, buyFee, sellFee } = asked;
  const query = new URLSearchParams();
  const put = (name: string, value: number | undefined) =>
    value !== undefined && query.set(name, plainNumber(value));
  put("amount", amount);
  if (code) query.set("currency", code);
  put("buy", buy);
  put("sell", sell);
  put("buyFee", buyFee);
  put("sellFee", sellFee);
  return `${PROFIT}?${query}`;
};

/** What such an address asks. Whatever is missing or wrong in it is left out. */
export function readProfit(
  query: Record<string, string | string[] | undefined>
): Partial<AskedTrade> {
  const read = (name: string, isRight: (value: number) => boolean) => {
    const text = query[name];
    const value = typeof text === "string" && /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
    return isRight(value) ? { [name]: value } : {};
  };
  return {
    ...readMoney(query),
    ...read("buy", isAmount),
    ...read("sell", isAmount),
    ...read("buyFee", isFee),
    ...read("sellFee", isFee),
  };
}
