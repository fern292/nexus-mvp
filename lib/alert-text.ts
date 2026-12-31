import { DOLLARS } from "@/lib/currency";
import { formatUsd } from "@/lib/format";

export type AlertType =
  | "PRICE_ABOVE"
  | "PRICE_BELOW"
  | "NEW_ASSET"
  | "COINS_LEFT"
  | "LONG_TERM"
  | "VALUE_DROP"
  | "VALUE_RISE"
  | "COST_ABOVE"
  | "COST_BELOW"
  | "YEAR_HIGH"
  | "YEAR_LOW"
  | "STABLE_SLIP"
  | "TOTAL_DROP"
  | "TOTAL_RISE"
  | "FEE_BELOW"
  | "TOTAL_ROUND";

/** Whether it compares a price with those of the year before. */
export const isAboutYear = (type: AlertType) => type === "YEAR_HIGH" || type === "YEAR_LOW";

/** Whether it compares a price with what someone paid. */
export const isAboutCost = (type: AlertType) => type === "COST_ABOVE" || type === "COST_BELOW";

/** Whether an alert watches one coin. The others are about everything someone has. */
export const isAboutToken = (type: AlertType) =>
  type === "PRICE_ABOVE" ||
  type === "PRICE_BELOW" ||
  type === "VALUE_DROP" ||
  type === "VALUE_RISE" ||
  isAboutCost(type) ||
  isAboutYear(type);

/** Whether it watches for round numbers, in a currency of its own. */
export const isMilestone = (type: AlertType) => type === "TOTAL_ROUND";

/** Whether it is about what sending costs. It keeps the network's name, and the coin its fee is paid in. */
export const isAboutFee = (type: AlertType) => type === "FEE_BELOW";

/** The networks whose fees change enough to wait for. Sending is always cheap on the others. */
export const FEE_NETWORKS = [
  { name: "Bitcoin", contract: "coingecko:bitcoin", symbol: "BTC" },
  { name: "Ethereum", contract: "native", symbol: "ETH" },
];

/** Whether it waits for a percentage. The others with a level wait for a price. */
export const isPercent = (type: AlertType) =>
  type === "VALUE_DROP" || type === "TOTAL_DROP" || type === "COST_BELOW" || isRise(type);

/** Whether it waits for a rise in percent. */
export const isRise = (type: AlertType) =>
  type === "VALUE_RISE" || type === "TOTAL_RISE" || type === "COST_ABOVE";

/** Whether it waits for something to happen, and not for a level. */
export const hasNoLevel = (type: AlertType) =>
  type === "NEW_ASSET" ||
  type === "COINS_LEFT" ||
  type === "LONG_TERM" ||
  type === "STABLE_SLIP" ||
  isMilestone(type) ||
  isAboutYear(type);

/** The countries that ask less for coins kept for long, by the way their taxes are counted. */
export const WAITS = {
  first: "United States",
  germany: "Germany",
  australia: "Australia",
  portugal: "Portugal",
} as const;
export type WaitMethod = keyof typeof WAITS;

/** Whose rules an alert about that goes by. Those from before there was a choice are American. */
export const readWait = (value: unknown): WaitMethod =>
  (Object.keys(WAITS) as WaitMethod[]).find((method) => method === value) ?? "first";

export interface Alert {
  id: string;
  type: AlertType;
  threshold: string | null;
  /** What its price is in. Null for dollars. */
  currency: string | null;
  isActive: boolean;
  armed: boolean;
  triggeredAt: string | null;
  /** The token it watches. None for a new token arriving. */
  contract: string | null;
  name: string | null;
  symbol: string | null;
  priceUsd: number | null;
  /** For LONG_TERM, whose taxes it is about. Null for the others. */
  wait: WaitMethod | null;
  /** What one cost someone on average. Only for an alert about that, and null without a purchase. */
  paidUsd: number | null;
  /** How much of its currency a dollar is. Null when nobody knows just now. */
  perUsd: number | null;
}

export const TYPES: Array<{ value: AlertType; label: string; description: string }> = [
  { value: "PRICE_ABOVE", label: "Price goes above", description: "When a token reaches a price" },
  { value: "PRICE_BELOW", label: "Price goes below", description: "When a token falls to a price" },
  { value: "VALUE_DROP", label: "24-hour drop", description: "When a token falls by a percentage" },
  { value: "VALUE_RISE", label: "24-hour rise", description: "When a token gains a percentage" },
  {
    value: "COST_ABOVE",
    label: "Above what I paid",
    description: "When a coin of yours is up by a percentage since you bought it",
  },
  {
    value: "COST_BELOW",
    label: "Below what I paid",
    description: "When a coin of yours is down by a percentage since you bought it",
  },
  {
    value: "YEAR_HIGH",
    label: "One-year high",
    description: "When a token costs more than on any day in a year",
  },
  {
    value: "YEAR_LOW",
    label: "One-year low",
    description: "When a token costs less than on any day in a year",
  },
  {
    value: "TOTAL_DROP",
    label: "My total falls",
    description: "When all your coins together lose a percentage in a day",
  },
  {
    value: "TOTAL_RISE",
    label: "My total rises",
    description: "When all your coins together gain a percentage in a day",
  },
  {
    value: "TOTAL_ROUND",
    label: "Milestones",
    description: "When all your coins together pass a round number, such as $10,000",
  },
  {
    value: "STABLE_SLIP",
    label: "Dollar coin slips",
    description: "When a coin you have that should stay at $1, such as USDC, falls below it",
  },
  {
    value: "FEE_BELOW",
    label: "Cheap to send",
    description: "When the network fee on Bitcoin or Ethereum falls to an amount",
  },
  { value: "NEW_ASSET", label: "New token", description: "When one arrives in a synced wallet" },
  {
    value: "COINS_LEFT",
    label: "Coins leave",
    description: "When something is sent out of a synced wallet, so you notice if it wasn't you",
  },
  {
    value: "LONG_TERM",
    label: "Almost long-term",
    description: "Two weeks before you have kept coins long enough to pay less tax in your country",
  },
];

/** What an alert watches for, in words. */
export function describe(
  alert: Pick<Alert, "type" | "threshold" | "currency" | "name" | "symbol" | "wait">
): string {
  const level = formatUsd(Number(alert.threshold), {
    code: alert.currency ?? DOLLARS.code,
    perUsd: 1,
  });
  const name = alert.name || alert.symbol || "This token";
  switch (alert.type) {
    case "PRICE_ABOVE":
      return `${name} goes above ${level}`;
    case "PRICE_BELOW":
      return `${name} goes below ${level}`;
    case "VALUE_DROP":
      return `${name} drops ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "VALUE_RISE":
      return `${name} rises ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "COST_ABOVE":
      return `${name} is ${Number(alert.threshold ?? 10)}% above what you paid`;
    case "COST_BELOW":
      return `${name} is ${Number(alert.threshold ?? 10)}% below what you paid`;
    case "YEAR_HIGH":
      return `${name} reaches its highest price in a year`;
    case "YEAR_LOW":
      return `${name} reaches its lowest price in a year`;
    case "TOTAL_DROP":
      return `All your coins together fall ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "TOTAL_RISE":
      return `All your coins together rise ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "TOTAL_ROUND":
      return "All your coins together pass a round number";
    case "STABLE_SLIP":
      return "A dollar coin you have slips below $1";
    case "FEE_BELOW":
      return `Sending on ${alert.name} costs ${level} or less`;
    case "NEW_ASSET":
      return "A new token arrives in a synced wallet";
    case "COINS_LEFT":
      return "Coins leave a synced wallet";
    case "LONG_TERM":
      return {
        first: "Coins you bought are almost long-term",
        germany: "Coins you bought are almost tax-free in Germany",
        australia: "Coins you bought almost get the discount in Australia",
        portugal: "Coins you bought are almost tax-free in Portugal",
      }[alert.wait ?? "first"];
  }
}
