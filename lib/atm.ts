export const ATM = "/market/crypto-atm";

/** What the machine really keeps, whatever it calls it. */
export interface AtmCost {
  /** What the coins are worth, in the money that was paid. */
  worth: number;
  kept: number;
  /** In percent of what was paid. Below 0 when someone would get more than they pay. */
  percent: number;
  level: "wrong" | "fair" | "high" | "extreme";
}

/** A good exchange takes less than this, in percent. */
const FAIR = 3;
const HIGH = 10;

export function atmCost(paid: number, coins: number, price: number): AtmCost {
  const worth = coins * price;
  const percent = (1 - worth / paid) * 100;
  // The price moves while someone types, so a little more than paid is still right.
  const level =
    percent < -FAIR ? "wrong" : percent <= FAIR ? "fair" : percent <= HIGH ? "high" : "extreme";
  return { worth, kept: Math.max(0, paid - worth), percent, level };
}

/** The US Treasury on what the machines cost, and how they are used by scammers. */
export const ATM_NOTICE =
  "https://www.fincen.gov/news/news-releases/fincen-issues-notice-use-convertible-virtual-currency-kiosks-scam-payments-and";
