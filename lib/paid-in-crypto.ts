export const PAID_IN_CRYPTO = "/market/paid-in-crypto";
/** The last day someone looked up the rules on the page. */
export const PAID_CHECKED = "2026-12-31";
export const IRS_PAID = "https://www.irs.gov/filing/digital-assets";

/** A price can't fall by more than all of it. */
export const isFall = (percent: number) => percent >= 0 && percent <= 100;

/**
 * What is left of pay in coins after tax on its worth that day, when the price falls before the tax
 * is due: with the tax changed into money at once, and with everything kept in coins.
 */
export function payLeft(pay: number, rate: number, fall: number) {
  const tax = (pay * rate) / 100;
  const part = 1 - fall / 100;
  return { tax, aside: (pay - tax) * part, kept: pay * part - tax };
}

export const INVOICE = [
  "The price in your own currency, such as $500. The number of coins comes second.",
  "Where the exchange rate comes from, and at what time it counts",
  "The coin and the network, such as USDC on Base",
  "Your address for the payment. Confirm it by phone, as scammers change addresses in emails.",
  "Until when they have to pay, and who pays the network fee",
  "What a normal invoice needs: your name, theirs, the date, a number, and tax where it applies",
];

export const PAID_TIPS = [
  "Write down what the coins were worth in your currency on the day you got them. You pay tax on that, like on any other pay.",
  "That worth is also your purchase price. If you sell later for more, you pay tax on the rest as well.",
  "Digital dollars such as USDC hardly move. That saves you from most of the trouble on this page.",
  "In the US, people who work for themselves pay a further tax on top, and usually pay four times a year.",
  "Are you employed? Then your employer normally takes the tax off, as with pay in money.",
  "Use an address only for work. Everyone you send an invoice to can see what else is on it.",
];
