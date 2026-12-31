import { CHECK_WEBSITE } from "@/lib/check-website";
import { NETWORK_FEES } from "@/lib/fee-list";

export const CHANGE_NETWORK = "/market/change-network";
/** The last day someone read what these networks say about it. */
export const BRIDGES_CHECKED = "2026-12-31";

export interface NetworkWay {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  answer: string;
  steps: string[];
  link?: { href: string; label: string };
}

export const NETWORK_WAYS: NetworkWay[] = [
  {
    id: "exchange",
    text: "I also have an account at an exchange",
    answer: "Then this is the easiest way. The exchange does the moving for you.",
    steps: [
      "Look in the exchange's app whether it takes the coin on the network you have it on. If that network isn't on its list, stop here.",
      "Send a small part there first, and wait until it shows up.",
      "Then send the rest, and withdraw it on the network you want.",
      "The exchange takes a fee for the withdrawal. It is shown before you confirm.",
    ],
    link: { href: NETWORK_FEES, label: "What does it cost to send right now?" },
  },
  {
    id: "to",
    text: "From Ethereum to a cheaper network, such as Base or Arbitrum",
    answer: "Use the network's own bridge. That takes minutes, and costs only the network fee.",
    steps: [
      "Go to the bridge from the website of the network, and never from an ad or a message.",
      "Move a small part first. Your address stays the same there.",
      "Take some ETH along, as you need it there to pay fees too.",
    ],
    link: { href: CHECK_WEBSITE, label: "Is this website real?" },
  },
  {
    id: "back",
    text: "Back to Ethereum",
    answer: "The network's own bridge takes about a week, on purpose. It is slow, but safe.",
    steps: [
      "Start it at the bridge, and write down when it will be ready.",
      "Come back after the wait to collect the coins. They don't arrive by themselves, and don't get lost if you are late.",
      "Keep some ETH on Ethereum, as collecting costs a fee there.",
      "In a hurry? An exchange or a fast bridge takes minutes, for a small fee. With a fast bridge you trust another company.",
    ],
  },
  {
    id: "between",
    text: "From one cheaper network to another",
    answer: "There is no official way straight across. You need an exchange or a fast bridge.",
    steps: [
      "With an exchange, send the coins there on the one network, and withdraw them on the other.",
      "Many wallets have a fast bridge built in, often called Swap or Bridge. Compare what you put in with what you get out before you confirm.",
      "Only use well-known ones. Bridges have lost billions to thieves, so never leave coins in one.",
    ],
  },
  {
    id: "dollars",
    text: "Digital dollars, such as USDC",
    answer:
      "The same dollar can exist in several versions on one network. Only the real one is taken everywhere.",
    steps: [
      "Before you move them, look up which version you will get. One with an extra letter, such as USDC.e, was made by a bridge.",
      "Exchanges often take only the real one. What you send them in another version can be stuck.",
      "The safest way is through an exchange, which gives you the real one.",
    ],
  },
  {
    id: "far",
    text: "To a network of another kind, such as Solana or Bitcoin",
    answer: "Take the way through an exchange. Your address there is a different one.",
    steps: [
      "You need a wallet for the other network first. An Ethereum address doesn't work on Solana or Bitcoin.",
      "Sell the coin for the other one at the exchange, and withdraw that to your new address.",
      "Whoever offers you “wrapped” coins gives you a promise, and not the coin itself. It is worth as much as the company behind it.",
      "In many countries, changing one coin into another counts as a sale for your taxes.",
    ],
  },
];

/** How long the official way back to Ethereum takes, where each network says so itself. */
export const WAITS_BACK: Array<{ name: string; days: number; url: string }> = [
  { name: "Arbitrum", days: 7, url: "https://docs.arbitrum.io/arbitrum-bridge/quickstart" },
  {
    name: "Base",
    days: 5,
    url: "https://docs.base.org/base-chain/network-information/transaction-finality",
  },
  {
    name: "Optimism",
    days: 7,
    url: "https://docs.optimism.io/app-developers/guides/bridging/basics",
  },
];
