import { askAlchemy, PATIENCE_MS } from "@/lib/ask-alchemy";
import { alchemyUrl } from "@/lib/chain";
import { ETHEREUM, keyOf, NETWORKS, owedCoin, type Network } from "@/lib/networks";
import { KNOWN_TOKENS, NATIVE } from "@/lib/tokens";
import { logError } from "@/lib/log";
import { DOLLARS, type FoundTrade } from "@/lib/trade-files";

/** One movement of a network's own coin or a token, the way Alchemy lists it. */
export interface Transfer {
  blockNum: string;
  hash: string;
  from: string;
  to: string | null;
  category: "external" | "internal" | "erc20";
  asset: string | null;
  rawContract: { value: string | null; address: string | null; decimal: string | null };
  metadata: { blockTimestamp: string };
}

/** A move between two wallets, which are told by their address. */
export interface FoundMove {
  day: string;
  symbol: string;
  contract: string;
  amount: number;
  from: string;
  to: string;
}

export interface WalletHistory {
  /** Coins that were swapped for others or for dollars. */
  trades: FoundTrade[];
  /** Coins that only came in. They can be bought elsewhere, a gift, or their own from another place. */
  received: FoundTrade[];
  /** Coins that went between this person's own wallets. */
  moves: FoundMove[];
  left: Array<{ reason: string; count: number }>;
  /** The first day it goes back to, when there is more than Folioheron reads. */
  since: string | null;
  /** Networks that couldn't be read just now. */
  unread: string[];
  /** About what staked SOL earned, which is among the trades. Null for wallets without any. */
  staking: { isUnread: boolean; since: string | null } | null;
}

const PAGE = 1000;
const MAX_PAGES = 5;
const WETH = KNOWN_TOKENS.find((t) => t.symbol === "WETH")!.contract;
// By contract, as anyone can call a token USDC.
const DOLLAR_COINS = new Set(
  KNOWN_TOKENS.filter((t) => DOLLARS.includes(t.symbol)).map((t) => t.contract)
);

/** The movements into or out of a wallet, the latest first, and whether there are more. */
export async function listTransfers(
  network: Network,
  side: "fromAddress" | "toAddress",
  address: string,
  /** Such as calls that moved nothing, which are left out otherwise. */
  more: { category?: string[]; excludeZeroValue?: boolean } = {},
  /** Whatever happened before this day isn't needed. */
  from?: string,
  until?: number
) {
  const url = alchemyUrl(network);
  if (!url) throw new Error("There is no Alchemy key");
  const found: Transfer[] = [];
  let pageKey: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = {
      [side]: address,
      category: ["external", ...(network.hasInternal ? ["internal"] : []), "erc20"],
      withMetadata: true,
      excludeZeroValue: true,
      ...more,
      order: "desc",
      maxCount: `0x${PAGE.toString(16)}`,
      ...(pageKey && { pageKey }),
    };
    const body = JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "alchemy_getAssetTransfers",
      params: [query],
    });
    const headers = { "Content-Type": "application/json" };
    const res = await askAlchemy(url, { method: "POST", headers, body }, until);
    // Its address has the key in it, so that stays out of what is said here.
    if (!res.ok) throw new Error(`Alchemy answered HTTP ${res.status}`);
    const { result, error } = (await res.json()) as {
      result?: { transfers: Transfer[]; pageKey?: string };
      error?: { message: string };
    };
    if (!result) throw new Error(error?.message ?? "Alchemy returned no result");
    found.push(...result.transfers);
    pageKey = result.pageKey || undefined;
    const last = result.transfers.at(-1);
    if (!pageKey || (from && last && last.metadata.blockTimestamp.slice(0, 10) < from)) break;
  }
  return { found, hasMore: pageKey !== undefined };
}

/** Interest between two steps makes amounts that only come and go differ by a hair. */
const DUST = 1e-6;

/**
 * What a transaction did to a wallet, coin by coin. Wrapped ETH is ETH. A coin that is lent out
 * is still there, and one that is borrowed has to go back, so neither is a purchase or a sale.
 */
function netOf(address: string, transfers: Transfer[]) {
  const net = new Map<string, number>();
  const most = new Map<string, number>();
  for (const { from, to, category, rawContract } of transfers) {
    const [source, target] = [from.toLowerCase(), to?.toLowerCase()];
    const isToken = category === "erc20";
    const token = rawContract.address?.toLowerCase() ?? (isToken ? null : NATIVE);
    if (!token || !rawContract.value || source === target) continue;
    // Wrapping and unwrapping, where only the side of the coin itself is listed.
    if (!isToken && (source === WETH || target === WETH)) continue;
    const decimals = isToken ? Number(rawContract.decimal ?? NaN) : 18;
    const amount = Number(BigInt(rawContract.value)) / 10 ** decimals;
    if (!Number.isFinite(amount)) continue;
    const owed = owedCoin(token);
    const coin = owed ?? token;
    const contract = coin === WETH ? NATIVE : coin;
    const isPlus = (source === address) === (owed !== null);
    net.set(contract, (net.get(contract) ?? 0) + (isPlus ? amount : -amount));
    most.set(contract, Math.max(most.get(contract) ?? 0, amount));
  }
  for (const [contract, amount] of net) {
    if (Math.abs(amount) < most.get(contract)! * DUST) net.delete(contract);
  }
  return net;
}

/** What one transaction did to a wallet, on any network. */
export interface Step {
  day: string;
  /** How much more or less there was of each coin after it. */
  net: Map<string, number>;
  /** Who the coins came from, if they only came in. */
  from: string[];
  /** Who they went to, if they only went out. */
  to: string[];
}

/** The steps in a list of transfers on Ethereum and its networks. */
export function toSteps(address: string, transfers: Transfer[]): Step[] {
  const byHash = new Map<string, Transfer[]>();
  for (const transfer of transfers) {
    const same = byHash.get(transfer.hash);
    if (same) same.push(transfer);
    else byHash.set(transfer.hash, [transfer]);
  }

  return [...byHash.values()].map((list) => ({
    day: list[0].metadata.blockTimestamp.slice(0, 10),
    net: netOf(address, list),
    from: list.map((t) => t.from.toLowerCase()),
    to: list.map((t) => (t.to ?? "").toLowerCase()),
  }));
}

/**
 * Work out from what happened in a wallet what was bought and sold. In one transaction something
 * has to go out and something else come in. `names` has the symbols of the coins Folioheron knows, and
 * `own` the addresses of this person's wallets, between which coins are only moved.
 */
export function findTrades(
  address: string,
  steps: Step[],
  names: Map<string, string>,
  own: Set<string>
): Pick<WalletHistory, "trades" | "received" | "moves" | "left"> {
  const trades: FoundTrade[] = [];
  const received: FoundTrade[] = [];
  const moves: FoundMove[] = [];
  const counts = { sent: 0, unknown: 0 };
  for (const { day, net, from: senders, to: takers } of steps) {
    let dollars = 0;
    const [ins, outs]: Array<Array<[string, number]>> = [[], []];
    let hasUnknown = false;
    for (const [contract, amount] of net) {
      if (Math.abs(amount) < 1e-12) continue;
      if (DOLLAR_COINS.has(contract)) dollars += amount;
      else if (!names.has(contract)) hasUnknown = true;
      else (amount > 0 ? ins : outs).push([contract, Math.abs(amount)]);
    }
    if (hasUnknown) {
      // Without knowing one side, a deposit or a share in a pool would look like a sale.
      counts.unknown++;
      continue;
    }
    if (ins.length + outs.length === 0) continue;
    const trade = (kind: "BUY" | "SELL", usd: number | null) => {
      return ([contract, amount]: [string, number]): FoundTrade => ({
        kind,
        day,
        symbol: names.get(contract)!,
        contract,
        amount,
        usd,
      });
    };
    const isIn = outs.length === 0 && dollars >= 0;
    const isOut = ins.length === 0 && dollars <= 0;
    if (isIn || isOut) {
      const others = isIn ? senders : takers;
      if (others.length > 0 && others.every((other) => own.has(other))) {
        const [from, to] = isIn ? [others[0], address] : [address, others[0]];
        for (const [contract, amount] of isIn ? ins : outs) {
          moves.push({ day, symbol: names.get(contract)!, contract, amount, from, to });
        }
      } else if (isIn) received.push(...ins.map(trade("BUY", null)));
      else counts.sent++;
      continue;
    }
    // Dollars say what it was worth when there is one coin on the other side of them.
    const usd = ins.length + outs.length === 1 ? Math.abs(dollars) : null;
    trades.push(...outs.map(trade("SELL", usd)), ...ins.map(trade("BUY", usd)));
  }
  const left = [
    { reason: "coins sent away, which can be a payment or a move", count: counts.sent },
    { reason: "transactions with a token Folioheron doesn't know", count: counts.unknown },
  ].filter((l) => l.count > 0);
  return { trades, received, moves, left };
}

/**
 * A transfer with its coin by the key Folioheron knows it under. The contract that wraps the network's
 * own coin is always called WETH here, and what it wraps is that coin.
 */
function withKeys(network: Network, transfer: Transfer): Transfer {
  const wrapper = network.tokens.find((t) => t.symbol === network.wrapped)!.address;
  const swap = (address: string) => (address.toLowerCase() === wrapper ? WETH : address);
  const { from, to, category, rawContract } = transfer;
  const token = category === "erc20" ? rawContract.address?.toLowerCase() : wrapper;
  const contract = token
    ? token === wrapper
      ? network.native.contract
      : keyOf(network, token)
    : null;
  return {
    ...transfer,
    from: swap(from),
    to: to && swap(to),
    rawContract: { ...rawContract, address: contract },
  };
}

/**
 * Everything that went in and out of a wallet, on every network. Throws when Ethereum's part
 * can't be read. With `from`, a day, it may stop once it is back there.
 */
export async function readMovements(address: string, from?: string) {
  const parts = await Promise.all(
    NETWORKS.map(async (network) => {
      const part = readNetwork(network, address, from);
      if (network === ETHEREUM) return { ...(await part), isRead: true, network };
      return part.then(
        (read) => ({ ...read, isRead: true, network }),
        (err) => {
          logError(`[wallets] History on ${network.name} failed:`, err);
          return { transfers: [], since: null, isRead: false, network };
        }
      );
    })
  );
  return {
    steps: toSteps(
      address,
      parts.flatMap((p) => p.transfers)
    ),
    // Before the latest of these days, something can be missing.
    since:
      parts
        .flatMap((p) => p.since ?? [])
        .sort()
        .at(-1) ?? null,
    unread: parts.filter((p) => !p.isRead).map((p) => p.network.name),
  };
}

async function readNetwork(network: Network, address: string, from?: string) {
  const until = Date.now() + PATIENCE_MS;
  const sides = await Promise.all([
    listTransfers(network, "fromAddress", address, {}, from, until),
    listTransfers(network, "toAddress", address, {}, from, until),
  ]);
  // Both sides are needed to tell a purchase, so it goes back as far as the shorter list does.
  const block = (t: Transfer) => Number(t.blockNum);
  const cut = Math.max(
    0,
    ...sides.map((s) => (s.hasMore ? block(s.found[s.found.length - 1]) : 0))
  );
  const transfers = sides
    .flatMap((s) => s.found)
    .filter((t) => block(t) > cut)
    // The network's own coin is listed by itself, and would count twice.
    .filter((t) => !network.nativeAddress || t.rawContract.address !== network.nativeAddress)
    .map((t) => withKeys(network, t));
  const days = transfers.map((t) => t.metadata.blockTimestamp.slice(0, 10)).sort();
  return { transfers, since: cut > 0 ? (days[0] ?? null) : null };
}
