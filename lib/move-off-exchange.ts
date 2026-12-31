import { CHECK_ADDRESS } from "@/lib/check-address";
import { NETWORK_FEES } from "@/lib/fee-list";
import { TRANSACTION } from "@/lib/transaction";
import { WHICH_WALLET } from "@/lib/which-wallet";

export const MOVE_OFF = "/market/move-off-exchange";

export interface MoveStep {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  how: string;
  /** A page of Folioheron that helps with it. */
  link?: { href: string; label: string };
}

/** In this order. Each one relies on those before it. */
export const MOVE_STEPS: MoveStep[] = [
  {
    id: "wallet",
    text: "Get a wallet of your own",
    how: "Take it from the maker's own website. An app is enough for a small amount, and a device is better for a large one.",
    link: { href: WHICH_WALLET, label: "Which wallet suits me?" },
  },
  {
    id: "words",
    text: "Write down its recovery phrase on paper",
    how: "These 12 or 24 words are your coins. No photo, no email, no cloud. Whoever sees them can take everything, and without them nobody can help you.",
  },
  {
    id: "network",
    text: "Pick the same network on both sides",
    how: "In your wallet, tap Receive and choose the coin. The network it shows there has to be the one you choose at the exchange. This is where most mistakes happen.",
    link: { href: NETWORK_FEES, label: "What does it cost to send right now?" },
  },
  {
    id: "address",
    text: "Copy the address, and compare it",
    how: "Never type it. After pasting it at the exchange, compare the first six and the last six characters with your wallet, as some viruses swap a copied address.",
    link: { href: CHECK_ADDRESS, label: "Check an address before you send" },
  },
  {
    id: "test",
    text: "Send a small amount first",
    how: "Take the smallest amount the exchange allows. You pay the fee twice, and that is worth it.",
  },
  {
    id: "arrived",
    text: "Wait until you see it in your wallet",
    how: "This can take from a minute to an hour. The exchange shows a link to the transaction, with which you can look it up.",
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
  {
    id: "rest",
    text: "Send the rest to the same address",
    how: "Compare the address and the network once more. With a large amount, you can also do it in two or three parts.",
  },
  {
    id: "records",
    text: "Download your list of purchases from the exchange",
    how: "You need it for your taxes, also years later, and an exchange can close. Moving coins to your own wallet isn't a sale in most countries.",
    link: { href: "/portfolio", label: "Portfolio" },
  },
];

/** What people move most, and the network each belongs on. */
export const USUAL_NETWORKS: Array<{ coin: string; text: string }> = [
  { coin: "Bitcoin (BTC)", text: "The Bitcoin network. Its addresses start with bc1, 1 or 3." },
  {
    coin: "Ether (ETH)",
    text: "Ethereum, also called ERC-20. Base and Arbitrum cost less, if your wallet shows them.",
  },
  { coin: "Solana (SOL)", text: "The Solana network." },
  {
    coin: "USDC, USDT",
    text: "They are on many networks. Pick one that your wallet shows, and keep a little of that network's own coin there to pay for fees later.",
  },
];
