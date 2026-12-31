"use client";

import { keepPreviousData, useQuery, type QueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import { every } from "@/lib/in-use";
import { isLive, TAB } from "@/lib/live-client";

/** Call our API. Throws an Error whose message can be shown as is. */
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: {
        "X-Nexus-Tab": TAB,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("Folioheron can't be reached. Check your connection.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) await signOut({ redirect: false });
    throw new Error(json?.error ?? "Something went wrong");
  }
  return json as T;
}

/** What only changes when something happens. The rest has prices in it, which always move. */
const NO_PRICES =
  /^\/api\/(alerts|notifications|summary|settings|feedback|problems|targets\/alert|plans|tax-report|famous\/follows)($|[/?])/;

/** Load something and keep it fresh while the page is in use: by being told, or once a minute. */
export function useApi<T>(path: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: [path],
    queryFn: () => api<T>(path),
    refetchInterval: () => (isLive() && NO_PRICES.test(path) ? false : every(60_000)()),
    placeholderData: keepPreviousData,
  });
}

/** What the market service says about a coin, which is slow at times and the same for everyone. */
const MARKET_FACTS =
  /^\/api\/market($|\/categories|\/fees|\/stablecoins|\/records|\/mood|\/halving|\/staking|\/months|\/mining|\/on-this-day|\/transaction|\/supplies|\/trends|\/coins\/[^/]+\/)/;

/** Load again whatever depends on what someone has, bought or sold. */
export const refreshHoldings = (
  queryClient: QueryClient,
  refetchType: "active" | "none" = "active"
) =>
  queryClient.invalidateQueries({
    refetchType,
    // The rest of the address can be in parts, like [".../coins/bitcoin", "details"].
    predicate: ({ queryKey }) => !MARKET_FACTS.test(queryKey.join("/")),
  });

/** Load again the alerts, the notifications, and the pages that count them. */
export const refreshNotifications = (queryClient: QueryClient, refetchType: "active" | "none") =>
  queryClient.invalidateQueries({
    refetchType,
    predicate: ({ queryKey }) =>
      /^\/api\/dashboard\/(summary|activity)/.test(String(queryKey[0])) ||
      NO_PRICES.test(String(queryKey[0])),
  });

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong";

export interface Summary {
  totalUsd: number;
  change24hUsd: number;
  change24hPercent: number;
  tokenCount: number;
  walletCount: number;
  activeAlerts: number;
  unreadNotifications: number;
  lastSyncAt: string | null;
  /** Since the coins were bought. Null when no purchase was written down. */
  gain: TotalGain | null;
  /** What sales made. Null when nothing was sold, and for a single portfolio. */
  takenUsd: number | null;
  /** Parts of the total that are staked or lent out. */
  stakedUsd: number;
  lentUsd: number;
  /** What has to be given back, which the total is already without. */
  owedUsd: number;
}

export interface Asset {
  id: string;
  contract: string;
  name: string | null;
  symbol: string | null;
  decimals: number;
  balance: string;
  priceUsd: number | null;
  valueUsd: number | null;
  change24h: number | null;
  chainId: number;
  /** The service it is lent out on, such as "Aave". */
  lentOn: string | null;
  lastUpdated: string;
  /** Where it was read from. Null for a token typed in by hand, which has a portfolio instead. */
  wallet: { id: string; address: string; label: string | null; ensName: string | null } | null;
  portfolio: { id: string; name: string } | null;
  /** Since it was bought. Null when no purchase says what it cost. */
  gain: Gain | null;
}

/** All of a coin together, and what is where. */
export interface HeldCoin extends Asset {
  places: Array<Omit<Asset, "gain">>;
}

export interface AssetPage {
  data: HeldCoin[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface Wallet {
  id: string;
  address: string;
  ensName: string | null;
  label: string | null;
  isPrimary: boolean;
  portfolios: Array<{ id: string; name: string; isSynced: boolean }>;
  lastSyncedAt: string | null;
  syncError: string | null;
  /** Whether Folioheron can look up what it bought and sold. */
  hasHistory: boolean;
  /** Whether Folioheron can look up who may take coins out of it. */
  hasPermissions: boolean;
  /** Whether Folioheron can look up what it paid in network fees. */
  hasFees: boolean;
  /** Whether Folioheron can look up its NFTs. */
  hasNfts: boolean;
  /** Where it is, when that isn't Ethereum and the networks that work like it. */
  network: string | null;
  /** Whether staking rewards are written down by themselves. Null where that isn't possible. */
  addsRewards: boolean | null;
  /** Whether swaps are written down by themselves. Null where Folioheron can't read any. */
  writesSwaps: boolean | null;
  tokenCount: number;
  valueUsd: number;
}

export interface Portfolio {
  id: string;
  name: string;
  /** Shows what its wallets hold. Otherwise it shows the amounts typed in by hand. */
  isSynced: boolean;
  totalUsd: number;
  change24hPercent: number;
  tokenCount: number;
  wallets: Array<{
    id: string;
    address: string;
    ensName: string | null;
    label: string | null;
    valueUsd: number;
    isElsewhere: boolean;
  }>;
  /** Tokens typed in by hand, also counted while sync hides them. */
  typedCount: number;
}

export interface FoundToken {
  contract: string;
  symbol: string;
  name: string;
  listed: boolean;
  looksLike?: string;
  priceUsd: number | null;
}

/** A coin on the market page. Null is what nobody knows about it. */
export interface MarketCoin {
  id: string | null;
  contract: string;
  symbol: string;
  name: string;
  /** On the list everyone sees. Any other is only there for whoever added it. */
  isTop: boolean;
  rank: number | null;
  price: number | null;
  marketCap: number | null;
  volume24h: number | null;
  supply: number | null;
  change1h: number | null;
  change24h: number | null;
  change7d: number | null;
}

export type { CoinDetails } from "@/lib/coin-details";
export type { SafetyAnswer, Sign } from "@/lib/coin-safety";
import type { Gain, TotalGain } from "@/lib/gains";
import type { Purchase } from "@/lib/position";
export type { Trade } from "@/lib/purchases";
export type { ComparisonReport } from "@/lib/compare";
export type TaxReport = Awaited<ReturnType<typeof import("@/lib/purchases").readTaxReport>>;
/** What selling would do in a country without short-term and long-term. */
export type PooledSales = Awaited<ReturnType<typeof import("@/lib/sellable").listPooled>>;
/** What could be sold in countries where the coins bought first go first. */
export type LotSales = Awaited<ReturnType<typeof import("@/lib/sellable").listLots>>;
/** What could be sold in France, where all coins are one portfolio. */
export type FrenchSales = Awaited<ReturnType<typeof import("@/lib/sellable").listFrench>>;
export type { WalletHistory } from "@/lib/wallet-history";
export type { NamedMove } from "@/lib/moves";
export type { ImportAnswer } from "@/lib/import-trades";

/** One coin's page: its numbers, and what the visitor has of it. */
export interface CoinPage {
  coin: MarketCoin;
  held: {
    amount: number;
    valueUsd: number | null;
    places: string[];
    lent: Array<{ service: string; amount: number }>;
    typed: Array<{ id: string; name: string; amount: number }>;
  } | null;
  purchases: Purchase[];
  /** What this person wrote down about it. */
  note: string | null;
  /** What would make them sell. */
  sellWhen: string | null;
  /** When to be reminded of the note. */
  remindAt: string | null;
}

/** Every coin there is, taken together. */
export interface MarketTotals {
  marketCap: number;
  marketCapChange24h: number | null;
  volume24h: number | null;
  volumeChange24h: number | null;
  bitcoin: number | null;
  ethereum: number | null;
  mood: number | null;
}

/** A coin someone watches, or added. `coin` is there when it isn't among the largest. */
export interface MarketPick {
  contract: string;
  isWatched: boolean;
  isImported: boolean;
  coin: MarketCoin | null;
}

export interface Mover {
  contract: string;
  symbol: string;
  name: string;
  change24h: number;
  /** What that change did to the total. */
  gainUsd: number;
}

export interface Slice {
  name: string;
  valueUsd: number;
}

export interface SyncResponse {
  results: Array<{ status: "success" | "skipped" | "error"; message?: string }>;
}

export interface Settings {
  /** Whether they asked for the newsletter. */
  wantsNews: boolean;
  /** Whether alerts come by email too. */
  alertEmails: boolean;
  /** How much demo feedback is waiting. Null for everyone but the owner. */
  feedback: { unread: number } | null;
  /** How many kinds of things went wrong lately. Null for everyone but the owner. */
  problems: { count: number } | null;
}

/** What there is to know before another account is joined to the one that is open. */
export interface JoinOffer {
  ticket: string;
  /** The way in that turned out to open the other account. */
  kind: "email" | "wallet";
  has: { portfolios: number; wallets: number; purchases: number; alerts: number };
  /** Whether its second way in is lost, because this account has one of that kind. */
  drops: boolean;
}

export type Mood = "GOOD" | "OKAY" | "BAD";

/** What someone wrote during the demo. */
export interface Feedback {
  id: string;
  mood: Mood;
  message: string;
  page: string;
  isPhone: boolean;
  isRead: boolean;
  createdAt: string;
}

export interface Arrival {
  id: string;
  contract: string;
  symbol: string | null;
  name: string | null;
  decimals: number;
  /** What was added, as a raw integer. */
  amount: string;
  valueUsd: number;
  wallet: { address: string; label: string | null; ensName: string | null };
}
