export const BORROWED_TRADING = "/market/borrowed-trading";
/** The last day someone looked up the rules on the page. */
export const BORROWED_CHECKED = "2026-12-31";
export const CFTC_PAGE =
  "https://www.cftc.gov/ConsumerProtection/FraudAwarenessPrevention/CFTCFraudAdvisories/understand_risks_of_virtual_currency.html";

export const WAYS = [
  { id: "up", text: "I think the price goes up" },
  { id: "down", text: "I think the price goes down" },
];

export interface BorrowedTrade {
  /** Money of one's own. */
  own: number;
  /** How many times that much is traded. */
  times: number;
  isUp: boolean;
  /** The exchange closes the trade while this much of its size is left, in percent. */
  reserve: number;
}

/** How far the price can go the wrong way until the exchange closes the trade, in percent. */
export function wayToZero({ times, isUp, reserve }: Omit<BorrowedTrade, "own">) {
  const rest = reserve / 100;
  const end = isUp ? (1 - 1 / times) / (1 - rest) : (1 + 1 / times) / (1 + rest);
  return Math.max(0, (isUp ? 1 - end : end - 1) * 100);
}

export function workOutTrade(trade: BorrowedTrade) {
  return {
    size: trade.own * trade.times,
    way: wayToZero(trade),
    /** What a move by one percent wins or loses. */
    perPercent: (trade.own * trade.times) / 100,
  };
}

/** Without borrowed money, nothing is closed. Few exchanges offer more than this. */
export const isTimes = (times: number) => times > 1 && times <= 200;
export const isReserve = (percent: number) => percent >= 0 && percent <= 25;

/** Shown next to each other. */
export const TIMES = [2, 5, 10, 20, 50, 100];

export const BORROWED_NOTES = [
  "You can be right in the end and still lose everything, if the price goes the wrong way for a minute first.",
  "It costs a fee every few hours for as long as you hold it. Over weeks, that can eat up your money without any move.",
  "The fee for buying and selling counts for the whole trade, and not only for your own money.",
  "With “cross margin”, the exchange takes the rest of your account too. With “isolated margin”, you only lose what you put into this trade.",
  "The exchange usually sells by itself, and doesn't call you first.",
  "In some countries, such as the UK, this isn't allowed for private customers.",
];

export const BORROWED_SAFER = [
  "Use your own money only. Then a fall hurts, but nobody closes your trade.",
  "Try it with pretend money first, for at least a month.",
  "If you do it anyway, stay at 2 times or less, and only use money you can lose completely.",
  "Never put in more to save a trade that is going wrong.",
  "Does it feel like gambling, or do you hide it from others? Then stop, and talk to someone about it.",
];
