import { CHECK_ADDRESS } from "@/lib/check-address";
import { SCAMMED } from "@/lib/scammed";
import { TRANSACTION } from "@/lib/transaction";

export const WRONG_ADDRESS = "/market/wrong-address";

/** The last day someone opened these pages of the exchanges. */
export const RECOVERY_CHECKED = "2026-12-31";

export interface WrongCase {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  /** How likely it is to get them back. */
  chance: "good" | "maybe" | "low";
  answer: string;
  steps: string[];
  link?: { href: string; label: string };
  /** Whether the pages of exchanges about this help. */
  isAtExchange?: boolean;
}

export const CHANCES: Record<WrongCase["chance"], string> = {
  good: "You will probably have them",
  maybe: "Perhaps, with someone's help",
  low: "Most likely they are gone",
};

export const CASES: WrongCase[] = [
  {
    id: "late",
    text: "I sent them, and nothing has arrived",
    chance: "good",
    answer: "They may still be on their way, or your wallet just doesn't show them.",
    steps: [
      "Look the transaction up. While it waits, there is nothing to do but be patient. Don't send it again.",
      "If it failed, the coins never left. You only lost the fee.",
      "If it is done and the address is right, the coins are there. Choose the right network in your wallet, or add the coin to the list it shows.",
    ],
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
  {
    id: "own",
    text: "To my own wallet, but on another network",
    chance: "good",
    answer:
      "Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche all use the same address, and your wallet has the key for each of them.",
    steps: [
      "Open the network the coins were sent on in your wallet, or add it. They should show up.",
      "To move them on, you need a little of that network's own coin for the fee.",
      "If your wallet doesn't know that network, use another wallet of a well-known maker that does. Only ever type your recovery phrase into such a wallet itself, never on a website.",
    ],
  },
  {
    id: "exchange",
    text: "To an exchange, on a network it doesn't use for that coin",
    chance: "maybe",
    answer:
      "Only the exchange has the key to that address. Some can get coins back, often for a fee, and others can't or won't.",
    steps: [
      "Look for “deposit recovery” in the exchange's help, or write to its support from inside your account.",
      "Have the link to the transaction, the coin, the amount and the network ready.",
      "Be patient. It can take weeks, and they may say no for a small amount or a rare coin.",
    ],
    isAtExchange: true,
  },
  {
    id: "memo",
    text: "To an exchange, without the memo or tag",
    chance: "maybe",
    answer:
      "Coins such as XRP and XLM need that number so that the exchange knows whose they are. Without it, they are at the exchange, but not in your account.",
    steps: [
      "Look for “missing memo” or “missing tag” in the exchange's help. Many have a form for it.",
      "Have the link to the transaction ready, and proof that the coins came from you.",
    ],
    isAtExchange: true,
  },
  {
    id: "stranger",
    text: "To an address of someone else, or one with a mistake in it",
    chance: "low",
    answer:
      "Nobody can undo it, no bank and no company. Only whoever has the key to that address could send them back.",
    steps: [
      "If you know whose address it is, ask them. They can simply send the coins back.",
      "If it belongs to an exchange, write to its support. They may be able to ask their customer.",
      "If nobody has the key, the coins stay there forever.",
    ],
    link: { href: CHECK_ADDRESS, label: "Check an address before you send" },
  },
  {
    id: "contract",
    text: "To the contract address of a coin",
    chance: "low",
    answer:
      "That is the program behind the coin, and not a wallet. Most of these have no way to send anything back.",
    steps: [
      "Write to the makers of the coin through their own website. A few can free coins that got stuck.",
      "Don't answer anyone who writes to you first about it.",
    ],
  },
  {
    id: "scam",
    text: "To someone who tricked me",
    chance: "low",
    answer: "Then this isn't a mistake but a crime, and the first hour counts.",
    steps: [
      "Don't send anything more, also not to get the first amount back.",
      "Tell the exchange you sent from right away. If the coins are still there, it can stop them.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
];

/** What exchanges say themselves about coins that came in the wrong way. */
export const RECOVERY_PAGES = [
  {
    name: "Binance",
    url: "https://www.binance.com/en/support/faq/detail/4d1347b4d6d44564ba44ea785703a4fd",
  },
  {
    name: "Coinbase",
    url: "https://help.coinbase.com/en/coinbase/trading-and-funding/sending-or-receiving-cryptocurrency/recover-unsupported-crypto",
  },
  {
    name: "Kraken",
    url: "https://support.kraken.com/articles/crypto-assets-deposit-recovery",
  },
];
