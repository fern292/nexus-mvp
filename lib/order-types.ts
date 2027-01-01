import type { Case } from "@/lib/cases";
import { SELL_ALL } from "@/lib/sell-all";

export const ORDER_TYPES = "/market/order-types";

const COINBASE = {
  name: "Coinbase",
  url: "https://help.coinbase.com/coinbase/trading-and-funding/advanced-trade/order-types",
};

export const ORDER_CASES: Case[] = [
  {
    id: "now",
    text: "Buy or sell right away",
    tone: "good",
    title: "Use a market order",
    answer:
      "You take the best price there is at this moment. It's certain that it happens, but not at which price.",
    steps: [
      "This is fine for large coins such as Bitcoin, and for normal amounts.",
      "With a small coin or a large amount, the price can move against you while you buy.",
      "Look at the price and the fee on the last screen before you confirm.",
    ],
    link: { href: SELL_ALL, label: "Could I sell all of it?" },
    sources: [COINBASE],
  },
  {
    id: "price",
    text: "Buy cheaper or sell higher than today",
    tone: "good",
    title: "Use a limit order",
    answer:
      "You name your price. It's certain that you don't get a worse one, but not that it ever happens.",
    steps: [
      "Example: Bitcoin is at $50,000, and you want to buy at $45,000. The order waits until someone sells to you at that price.",
      "If the price never gets there, nothing happens, and you pay nothing.",
      "It can also happen in parts, if only a few coins are for sale at your price.",
      "Many exchanges take a lower fee for it.",
      "Look at your open orders from time to time. Forgotten ones still count months later.",
    ],
    sources: [COINBASE],
  },
  {
    id: "protect",
    text: "Sell by itself if the price falls too far",
    tone: "careful",
    title: "Use a stop order, and know its limits",
    answer:
      "It sells as soon as the price falls to the one you set. In a fast fall, you may get much less than that.",
    steps: [
      "Example: Bitcoin is at $50,000, and your stop is at $42,000. Once it gets there, your coins are sold at the next price.",
      "Don't set it too close. Crypto often falls by 10% and comes back, and then you have sold for nothing.",
      "It's a real sale, so it also counts for your taxes.",
      "It only works for coins at the exchange, and not for those in your own wallet.",
    ],
    sources: [COINBASE],
  },
  {
    id: "stop-limit",
    text: "The same, but not below a certain price",
    tone: "careful",
    title: "Use a stop-limit order, but it may not sell at all",
    answer:
      "It has two prices: one that starts the sale, and one you want at least. If the price falls past both, you keep the coins.",
    steps: [
      "Example: start at $42,000, and sell for at least $41,000. If the price jumps to $39,000, nothing is sold.",
      "Leave enough room between the two.",
      "Is it more important to get out than to get a good price? Then use a normal stop order.",
    ],
    sources: [COINBASE],
  },
  {
    id: "both",
    text: "Take my profit, or limit my loss, whichever comes first",
    tone: "careful",
    title: "Use a bracket order, if your exchange has it",
    answer:
      "It sets a higher and a lower price at once. When one of them happens, the other is taken away.",
    steps: [
      "Other names for it are OCO, or take profit and stop loss.",
      "Without it, don't place two single orders for the same coins. Most exchanges don't allow it.",
      "Decide on both prices before you buy, while you are calm.",
    ],
    sources: [COINBASE],
  },
  {
    id: "often",
    text: "Buy a bit every week or month",
    tone: "good",
    title: "Use a recurring order",
    answer:
      "The exchange buys for the same amount each time. You don't have to guess the right day.",
    steps: [
      "Look at the fee first. For small amounts, it's often much higher than for a limit order.",
      "Make sure that there is enough money in the account.",
      "Write down when you want to look at it again, so that it doesn't run on forever.",
    ],
    link: { href: "/market/buying-regularly", label: "What if I had bought crypto every month?" },
  },
];

export const ORDER_MISTAKES = [
  "A zero too many. Read the amount and the price aloud before you confirm.",
  "Buy and sell mixed up. The button usually has another color, but not everywhere.",
  "The amount in the wrong unit, such as 100 coins instead of 100 dollars.",
  "A limit order to buy above today's price. It happens right away.",
  "An order for more than you have, because you switched on borrowed money by mistake.",
];
