export const TAKE_CRYPTO = "/market/take-crypto";
/** The last day someone looked up the prices on the page. */
export const TAKE_CHECKED = "2026-12-31";

export interface ShopFees {
  /** What customers pay in crypto in a month, and one of them on average. */
  sales: number;
  average: number;
  /** In percent, and the fixed part of each card payment. */
  card: number;
  fixed: number;
  crypto: number;
}

/** What the same sales cost in fees by card and in crypto, in a month. */
export function shopFees({ sales, average, card, fixed, crypto }: ShopFees) {
  const byCard = (sales * card) / 100 + (sales / average) * fixed;
  const inCrypto = (sales * crypto) / 100;
  const saved = byCard - inCrypto;
  // How far the price may fall before the coins are changed until nothing of that is left.
  return { byCard, inCrypto, saved, fall: (Math.max(0, saved) / sales) * 100 };
}

export const isFee = (percent: number) => percent >= 0 && percent <= 20;
export const isFixed = (amount: number) => amount >= 0 && amount <= 100;

/** Prices as their own websites give them. The names aren't translated. */
export const SHOP_SERVICES = [
  {
    name: "Stripe",
    url: "https://docs.stripe.com/payments/stablecoin-payments",
    text: "1.5% for digital dollars. You get normal money. In the US, but not in New York.",
  },
  {
    name: "Square",
    url: "https://squareup.com/help/us/en/article/8622-accept-and-manage-bitcoin-payments",
    text: "1% for Bitcoin since January 1, 2027. You get dollars or Bitcoin. In the US, but not in New York.",
  },
  {
    name: "BitPay",
    url: "https://bitpay.com/pricing",
    text: "1% to 2% and 25 cents, depending on how much you sell. Takes many coins, and pays out normal money.",
  },
];

export const SHOP_SWINGS = [
  "Write your prices in your own currency. The number of coins is worked out when someone pays.",
  "Let the service change everything into money at once. Then you never own a coin that can fall.",
  "Or take digital dollars only, such as USDC. They hardly move.",
  "Do you want to keep some coins? Decide on a fixed part, such as 10%, and change the rest.",
];

export const SHOP_RULES = [
  "A payment in crypto can't be called back. That protects you from fraud, but refunds are up to you.",
  "Give refunds in the worth of that day in your currency, and say so in your terms.",
  "For taxes, it is a normal sale by its worth that day. Sales tax or VAT applies as well.",
  "If you keep coins and their price changes, that is a gain or loss of its own.",
  "Never hand over goods because of a picture of a payment. Look in your own app.",
  "Did someone pay too much and wants the rest back? That is a known scam.",
  "Without a service, you only pay network fees. But you do the prices, the records and the refunds yourself.",
  "Ask your customers first. If hardly anyone wants to pay that way, it isn't worth the work.",
];
