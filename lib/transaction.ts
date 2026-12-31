/** What a transaction did, and how the link to one is read. The page and the server share this. */
import { looksSecret } from "@/lib/key-text";
import { BITCOIN, SOLANA } from "@/lib/networks";

export const TRANSACTION = "/market/what-is-this-transaction";

/** How much more or less of a coin somebody had after a transaction. */
export interface Change {
  who: string;
  contract: string;
  symbol: string;
  /** Below zero when it left. The fee isn't in it. */
  amount: number;
  /** What that was worth on the day itself. Null when nobody recorded a price. */
  usd: number | null;
  /** On a list of checked coins. Anyone can make another one with the same name. */
  isKnown: boolean;
  /** A collectible, where the amount is how many. */
  isCollectible: boolean;
}

export interface TransactionAnswer {
  /** The number of the network, as in `NETWORKS`, or below zero for Bitcoin and Solana. */
  network: number;
  networkName: string;
  state: "done" | "failed" | "waiting";
  /** Null while it waits. */
  at: number | null;
  /** Who paid for it. Null for new coins that a miner made. */
  sender: string | null;
  /** The changes of the sender first, then the largest. */
  changes: Change[];
  /** How many more changes there were. */
  more: number;
  fee: { amount: number; symbol: string; usd: number | null } | null;
  /** The sender let someone else move a coin, or took that back. */
  permission: {
    spender: string;
    symbol: string;
    isTakenBack: boolean;
    isUnlimited: boolean;
  } | null;
  /** Nothing was moved, but it was made to look as if. */
  isEmptyMove: boolean;
  /** It may have brought the sender more of the network's own coin, which couldn't be read. */
  isIncomplete: boolean;
  /** Bitcoin, where nobody can tell the change from a payment. */
  mayHaveChange: boolean;
  /** Who some of the addresses belong to. */
  names: Record<string, string>;
}

export interface TransactionLink {
  network: number;
  hash: string;
}

export type LinkReading =
  | { state: "read"; link: TransactionLink }
  /** The number of a transaction looks just like a private key, so it is only taken in a link. */
  | { state: "bare" }
  | { state: "secret" }
  /** A link to an address, a coin or a block. */
  | { state: "other" }
  | { state: "test" }
  | { state: "unknown" };

/** The websites that show transactions, by the network each is about. */
const EXPLORERS: Record<string, number> = {
  "etherscan.io": 1,
  "eth.blockscout.com": 1,
  "ethplorer.io": 1,
  "optimistic.etherscan.io": 10,
  "explorer.optimism.io": 10,
  "optimism.blockscout.com": 10,
  "bscscan.com": 56,
  "polygonscan.com": 137,
  "polygon.blockscout.com": 137,
  "basescan.org": 8453,
  "base.blockscout.com": 8453,
  "arbiscan.io": 42161,
  "arbitrum.blockscout.com": 42161,
  "snowtrace.io": 43114,
  "snowscan.xyz": 43114,
  "mempool.space": BITCOIN.id,
  "blockstream.info": BITCOIN.id,
  "solscan.io": SOLANA.id,
  "explorer.solana.com": SOLANA.id,
  "solana.fm": SOLANA.id,
};
/** One website for several networks, which are named in the rest of the link. */
const IN_PATH: Array<[RegExp, number]> = [
  [/\/(bitcoin|btc)\//i, BITCOIN.id],
  [/\/(ethereum|eth)\//i, 1],
  [/\/solana\//i, SOLANA.id],
  [/\/base\//i, 8453],
  [/\/(arbitrum|arbitrum-one)\//i, 42161],
  [/\/optimism\//i, 10],
  [/\/polygon\//i, 137],
  [/\/(bnb|bsc)\//i, 56],
  [/\/avalanche\//i, 43114],
];
const SEVERAL = ["blockchair.com", "blockchain.com", "oklink.com"];
const TEST = /testnet|signet|sepolia|holesky|hoodi|amoy|fuji|devnet/i;

/** Whether this can be the number of a transaction there. */
export function isTransactionHash(network: number, hash: string): boolean {
  if (network === BITCOIN.id) return /^[\da-f]{64}$/.test(hash);
  if (network === SOLANA.id) return /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(hash);
  return /^0x[\da-f]{64}$/.test(hash);
}

/** Reads a pasted link, or null when there is nothing. The link itself is never opened. */
export function readTransactionLink(input: string): LinkReading | null {
  const text = input.replace(/[\s\u200b-\u200f\u2060\ufeff]+/g, "");
  if (!text) return null;
  // Words may end in a full stop, but only a link has one of these.
  if (!text.includes("/")) {
    const isOne = !/\s/.test(input.trim());
    if (isOne && /^((0x)?[\da-fA-F]{64}|[1-9A-HJ-NP-Za-km-z]{80,90})$/.test(text)) {
      return { state: "bare" };
    }
    return { state: looksSecret(input) ? "secret" : "unknown" };
  }
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return { state: "unknown" };
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  if (TEST.test(url.hostname + url.pathname + url.search)) return { state: "test" };
  const network =
    EXPLORERS[host] ??
    (SEVERAL.includes(host)
      ? IN_PATH.find(([part]) => part.test(`${url.pathname}/`))?.[1]
      : undefined);
  if (network === undefined) return { state: "unknown" };
  const hash = url.pathname
    .split("/")
    .map((part) => (network === SOLANA.id ? part : part.toLowerCase()))
    .find((part) => isTransactionHash(network, part));
  return hash ? { state: "read", link: { network, hash } } : { state: "other" };
}

const SHOWN_ON: Record<number, string> = {
  1: "etherscan.io",
  10: "optimistic.etherscan.io",
  56: "bscscan.com",
  137: "polygonscan.com",
  8453: "basescan.org",
  42161: "arbiscan.io",
  43114: "snowtrace.io",
  [BITCOIN.id]: "mempool.space",
  [SOLANA.id]: "solscan.io",
};
export const explorerOf = (network: number) => SHOWN_ON[network];

/** Two pizzas for 10,000 bitcoins, on May 22, 2010. */
export const EXAMPLE_LINK =
  "https://mempool.space/tx/a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d";

/** What happened in one word, as seen by whoever sent it. */
export type Story =
  | "failed"
  | "waiting"
  | "empty"
  | "mined"
  | "permission"
  | "swap"
  | "sent"
  | "received"
  | "others"
  | "nothing";

export function storyOf({
  state,
  sender,
  changes,
  permission,
  isEmptyMove,
}: TransactionAnswer): Story {
  if (state === "failed") return "failed";
  if (state === "waiting") return "waiting";
  if (sender === null) return "mined";
  const own = changes.filter((c) => c.who === sender);
  const gave = own.some((c) => c.amount < 0);
  const got = own.some((c) => c.amount > 0);
  if (gave && got) return "swap";
  if (gave) return "sent";
  if (got) return "received";
  if (permission) return "permission";
  if (changes.length > 0) return "others";
  return isEmptyMove ? "empty" : "nothing";
}
