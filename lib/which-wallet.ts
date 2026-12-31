import { type OfficialSite, OFFICIAL } from "@/lib/official-sites";

export const WHICH_WALLET = "/market/which-wallet";

/** The last day someone looked up what these wallets can do. */
export const WALLETS_CHECKED = "2026-12-31";

export interface Question {
  id: "amount" | "use" | "coins" | "words";
  /** In English, which is also the key of each translation. */
  text: string;
  options: Array<{ id: string; text: string }>;
}

export const QUESTIONS: Question[] = [
  {
    id: "amount",
    text: "How much crypto do you have, or want to have?",
    options: [
      { id: "little", text: "A little. Losing it wouldn't hurt" },
      { id: "some", text: "Some. Losing it would hurt" },
      { id: "lot", text: "A lot. Losing it would be very bad" },
    ],
  },
  {
    id: "use",
    text: "What do you want to do with it?",
    options: [
      { id: "keep", text: "Keep it for years" },
      { id: "send", text: "Send some or pay with it now and then" },
      { id: "apps", text: "Use it often, with crypto apps and websites" },
    ],
  },
  {
    id: "coins",
    text: "Which coins?",
    options: [
      { id: "bitcoin", text: "Only Bitcoin" },
      { id: "ethereum", text: "Mostly Ethereum, and coins on it such as USDC" },
      { id: "solana", text: "Mostly Solana" },
      { id: "many", text: "Many different ones" },
    ],
  },
  {
    id: "words",
    text: "Could you keep 12 or 24 words on paper, safe and secret, for many years?",
    options: [
      { id: "yes", text: "Yes" },
      { id: "no", text: "I'd rather not" },
    ],
  },
];

export type Answers = Partial<Record<Question["id"], string>>;
/** A device keeps the key off the phone. An app has it on the phone. */
export type WalletKind = "exchange" | "app" | "device" | "both" | "wordless";

export interface Suggestion {
  kind: WalletKind;
  /** Names on the list of official addresses, in the order of the alphabet. */
  devices: string[];
  apps: string[];
}

type Coins = "bitcoin" | "ethereum" | "solana" | "many";
const APPS: Record<Coins, string[]> = {
  bitcoin: ["BlueWallet", "Exodus"],
  ethereum: ["MetaMask", "Rabby", "Rainbow"],
  solana: ["Phantom", "Solflare"],
  many: ["Exodus", "Trust Wallet"],
};
const DEVICES: Record<Coins, string[]> = {
  bitcoin: ["BitBox", "Ledger", "Trezor"],
  ethereum: ["BitBox", "Ledger", "Trezor"],
  solana: ["Ledger", "Trezor"],
  many: ["Ledger", "Trezor"],
};

/** The kind of wallet that fits, or null while a question is open. */
export function suggest({ amount, use, coins, words }: Answers): Suggestion | null {
  if (!amount || !use || !coins || !words) return null;
  const apps = APPS[coins as Coins];
  const devices = DEVICES[coins as Coins];
  if (words === "no") {
    return amount === "little" && use !== "apps"
      ? { kind: "exchange", devices: [], apps: [] }
      : { kind: "wordless", devices: ["Tangem"], apps: ["Zengo"] };
  }
  if (amount === "lot") {
    return use === "keep" ? { kind: "device", devices, apps: [] } : { kind: "both", devices, apps };
  }
  return amount === "some" && use === "keep"
    ? { kind: "device", devices, apps: [] }
    : { kind: "app", devices: [], apps };
}

export const siteOf = (name: string): OfficialSite => OFFICIAL.find((o) => o.name === name)!;
