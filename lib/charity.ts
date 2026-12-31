export const CHARITY = "/market/give-to-charity";
/** The last day someone looked up the rules on the page. */
export const CHARITY_CHECKED = "2026-12-31";

export const IRS_CHARITY =
  "https://www.irs.gov/individuals/international-taxpayers/frequently-asked-questions-on-digital-asset-transactions";
export const IRS_SEARCH =
  "https://www.irs.gov/charities-non-profits/tax-exempt-organization-search";

export const HAD_FOR = [
  { id: "long", text: "More than a year" },
  { id: "short", text: "A year or less" },
];

export const isRate = (percent: number) => percent >= 0 && percent < 100;

export interface GiftAnswer {
  /** Give the coins as they are, wait until the year is over, or sell them first. */
  best: "coins" | "wait" | "sell" | "same";
  /** What selling first would cost in tax. */
  tax: number;
}

/** Whether to give coins as they are or to sell them first, by the rules in the US. */
export function giveCoins(worth: number, paid: number, isLong: boolean, rate: number): GiftAnswer {
  const gain = worth - paid;
  const tax = (Math.max(0, gain) * rate) / 100;
  if (gain < 0) return { best: "sell", tax };
  if (tax === 0) return { best: "same", tax };
  return { best: isLong ? "coins" : "wait", tax };
}

export const CHARITY_CHECKS = [
  "Type the address of the charity yourself. Scammers copy whole websites and change only the address for the coins.",
  "Look it up in the list of your country's tax office. In the US, only a gift to one on that list counts for your taxes.",
  "Did someone ask you by phone, message or in a video of a famous person? Hang up, and go to the charity's own website.",
  "Ask which coins it takes, and on which network. What goes to the wrong network is often lost.",
  "Send a small amount first. Nobody can undo a gift in crypto.",
];
export const CHARITY_PAPERS = [
  "Ask for a receipt with the day, the coin and the number of coins.",
  "For $250 or more, you need that receipt in writing before you file your taxes.",
  "Above $500, a form called 8283 goes with your tax return.",
  "Above $5,000, you need an appraisal by an expert, even though everyone can look up the price.",
  "Without listing your deductions one by one, only gifts of money count since 2026, up to $1,000, or $2,000 for a couple. Coins don't.",
];
