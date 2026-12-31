export const CRYPTO_CARD = "/market/crypto-card";

export const PAY_WITH = [
  { id: "money", text: "Money or digital dollars, such as USDC" },
  { id: "coins", text: "Coins that go up and down, such as Bitcoin" },
];

export const isShare = (percent: number) => percent >= 0 && percent <= 100;
export const isPrice = (value: number) => value >= 0 && value < 1e9;

export interface CardUse {
  /** Spent in a month, and what the card costs in a month. */
  spend: number;
  fee: number;
  /** In percent of what is spent: what comes back, and what changing coins loses. */
  back: number;
  lost: number;
  /** How far the coins are up since they were bought, and the tax on that, in percent. */
  up: number;
  tax: number;
  /** What comes back with a normal card, in percent. */
  normalBack: number;
}

export interface CardAnswer {
  /** Each in a year. Below 0 when it costs more than it brings. */
  crypto: number;
  normal: number;
  tax: number;
  better: "crypto" | "normal" | "same";
}

/** Closer than this, in percent of what is spent, it makes no difference. */
const SAME = 0.1;

export function compareCards({ spend, fee, back, lost, up, tax, normalBack }: CardUse): CardAnswer {
  const year = spend * 12;
  // Of coins that doubled, half of what is spent is profit.
  const owed = year * (up / (100 + up)) * (tax / 100);
  const crypto = (year * (back - lost)) / 100 - fee * 12 - owed;
  const normal = (year * normalBack) / 100;
  const gap = crypto - normal;
  const better = Math.abs(gap) <= (year * SAME) / 100 ? "same" : gap > 0 ? "crypto" : "normal";
  return { crypto, normal, tax: owed, better };
}
