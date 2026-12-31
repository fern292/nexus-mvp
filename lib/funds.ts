export const FUNDS_PAGE = "/market/bitcoin-funds";
/** The last day someone went through the list and its sources. */
export const FUNDS_CHECKED = "2026-12-31";

/** A fund at a bank or broker that holds bitcoins. */
export interface Fund {
  /** What to look for at a broker. */
  symbol: string;
  name: string;
  /** What it keeps each year, in percent. */
  yearly: number;
}

/** Each fee is the one from January 1, 2027. Discounts that were about to end don't count. */
export const FUNDS: Array<{ id: string; title: string; funds: Fund[] }> = [
  {
    id: "us",
    title: "Sold in the United States",
    funds: [
      { symbol: "MSBT", name: "Morgan Stanley", yearly: 0.14 },
      { symbol: "BTC", name: "Grayscale Mini", yearly: 0.15 },
      { symbol: "EZBC", name: "Franklin", yearly: 0.19 },
      { symbol: "BITB", name: "Bitwise", yearly: 0.2 },
      { symbol: "HODL", name: "VanEck", yearly: 0.2 },
      { symbol: "ARKB", name: "ARK 21Shares", yearly: 0.21 },
      { symbol: "BTCO", name: "Invesco", yearly: 0.25 },
      { symbol: "FBTC", name: "Fidelity", yearly: 0.25 },
      { symbol: "IBIT", name: "iShares (BlackRock)", yearly: 0.25 },
      { symbol: "GBTC", name: "Grayscale", yearly: 1.5 },
    ],
  },
  {
    id: "europe",
    title: "Sold in Europe",
    funds: [
      { symbol: "BTC1", name: "Bitwise", yearly: 0.08 },
      { symbol: "CBTC", name: "21Shares", yearly: 0.1 },
      { symbol: "BTCW", name: "WisdomTree", yearly: 0.15 },
    ],
  },
];

export const MOST_FUND_YEARS = 50;

/** What a fund has kept after so many years, if the price stayed where it is. */
export const keptByFund = (amount: number, yearly: number, years: number) =>
  amount * (1 - (1 - yearly / 100) ** years);

/** After how many years a fund has cost more than buying the coin once. Null when it never does. */
export function yearsUntilDearer(yearly: number, once: number): number | null {
  if (once >= 100 || yearly <= 0) return null;
  return Math.log(1 - once / 100) / Math.log(1 - yearly / 100);
}
