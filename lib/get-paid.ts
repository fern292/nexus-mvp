/** What goes into a payment request. The page works it out in the browser, so nobody else sees it. */
import { NETWORKS, owedCoin, SOLANA } from "@/lib/networks";
import { COIN_PREFIX } from "@/lib/tokens";
import type { AddressKind } from "@/lib/read-address";

export const GET_PAID = "/market/get-paid";

/** One coin on one network that an address can receive. */
export interface Way {
  id: string;
  symbol: string;
  network: string;
  /** The key of its price in the market list. */
  contract: string;
  /** How many digits after the point the network knows. */
  decimals: number;
  /** Worth a dollar by design, so that nobody is asked for $100.02 worth. */
  isDollar: boolean;
  /** A link that wallets understand, with the amount in it. Null where there is no common one. */
  link: ((address: string, amount: string) => string) | null;
}

/** "0.0015" as a whole number of the smallest unit, "1500" with six digits. */
export function inUnits(amount: string, decimals: number): string {
  const [whole, rest = ""] = amount.split(".");
  return `${whole}${rest.padEnd(decimals, "0").slice(0, decimals)}`.replace(/^0+(?=\d)/, "");
}

const coin = (id: string) => `${COIN_PREFIX}${id}`;
const simple = (id: string, symbol: string, network: string, scheme: string): Way => ({
  ...{ id, symbol, network, contract: coin(id), decimals: 8, isDollar: false },
  link: (address, amount) => `${scheme}:${address}?amount=${amount}`,
});
/** Where no link is common, the code only holds the address. */
const bare = (id: string, symbol: string, network: string, contract = coin(id)): Way => ({
  ...{ id, symbol, network, contract, decimals: 6, isDollar: symbol === "USDT", link: null },
});

const DOLLARS = ["USDC", "USDT"];
const onEthereum = NETWORKS.flatMap((n): Way[] => [
  {
    id: `${n.key}-${n.native.symbol}`,
    symbol: n.native.symbol,
    network: n.name,
    contract: n.native.contract,
    decimals: 18,
    isDollar: false,
    link: (address, amount) => `ethereum:${address}@${n.id}?value=${inUnits(amount, 18)}`,
  },
  ...n.tokens
    // What is lent out or owed has the coin's symbol too, and isn't the coin.
    .filter((t) => DOLLARS.includes(t.symbol) && !t.lentOn && !owedCoin(t.contract))
    .map((t): Way => ({
      id: `${n.key}-${t.symbol}`,
      symbol: t.symbol,
      network: n.name,
      contract: t.contract,
      decimals: t.decimals,
      isDollar: true,
      link: (address, amount) =>
        `ethereum:${t.address}@${n.id}/transfer?address=${address}&uint256=${inUnits(amount, t.decimals)}`,
    })),
]);
const USDC = NETWORKS[0].tokens.find((t) => t.symbol === "USDC")!.contract;
const USDT = NETWORKS[0].tokens.find((t) => t.symbol === "USDT")!.contract;
const SOLANA_USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

/** What can be asked for, by the kind of address someone has. */
export const WAYS: Partial<Record<AddressKind, Way[]>> = {
  bitcoin: [simple("bitcoin", "BTC", "Bitcoin", "bitcoin")],
  litecoin: [simple("litecoin", "LTC", "Litecoin", "litecoin")],
  dogecoin: [simple("dogecoin", "DOGE", "Dogecoin", "dogecoin")],
  ethereum: onEthereum,
  solana: [
    { ...simple("solana", "SOL", "Solana", "solana"), contract: SOLANA.native.contract },
    {
      ...{ id: "solana-USDC", symbol: "USDC", network: "Solana", contract: USDC },
      ...{ decimals: 6, isDollar: true },
      link: (address, amount) => `solana:${address}?amount=${amount}&spl-token=${SOLANA_USDC}`,
    },
  ],
  tron: [bare("tron-usdt", "USDT", "Tron", USDT), bare("tron", "TRX", "Tron")],
  cardano: [bare("cardano", "ADA", "Cardano")],
  xrp: [bare("ripple", "XRP", "XRP")],
};

/**
 * How many coins to ask for, as text that has every digit. Cents are enough for a dollar coin, and
 * six digits that count for any other. Null when that rounds to nothing.
 */
export function coinsFor(amount: number, way: Pick<Way, "decimals" | "isDollar">): string | null {
  if (!(amount > 0) || !Number.isFinite(amount)) return null;
  const digits = way.isDollar
    ? 2
    : Math.min(way.decimals, 8, Math.max(2, 5 - Math.floor(Math.log10(amount))));
  const text = amount.toFixed(digits).replace(/\.?0+$/, "");
  return Number(text) > 0 ? text : null;
}
