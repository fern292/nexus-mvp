import {
  CHAINS,
  deriveAddresses,
  possibleKeys,
  readWalletKey,
  writeWalletKey,
  type Chain,
} from "@/lib/bitcoin-keys";
import { inParallel } from "@/lib/in-parallel";

export interface Output {
  scriptpubkey_address?: string;
  value: number;
}
export interface BitcoinTransaction {
  txid: string;
  vin: Array<{ prevout: Output | null }>;
  vout: Output[];
  /** In satoshis. */
  fee: number;
  status: { block_time: number };
}
/** One that may still wait to be written down. */
export type AnyBitcoinTransaction = Omit<BitcoinTransaction, "status"> & {
  status: { confirmed: boolean; block_time?: number };
};
interface Stats {
  funded_txo_sum: number;
  spent_txo_sum: number;
  tx_count: number;
}

const services = () =>
  process.env.BITCOIN_API_URL
    ? [process.env.BITCOIN_API_URL]
    : ["https://mempool.space/api", "https://blockstream.info/api"];

const ROUNDS = 5;
const WAIT_MS = 2_000;
/** How many questions a wallet asks at the same time. */
const AT_ONCE = 6;
let turn = 0;
/** When each service last failed to answer. The other one is asked first for a while. */
const failedAt = new Map<string, number>();
const REST_MS = 30_000;
const isResting = (url: string) => Date.now() - (failedAt.get(url) ?? 0) < REST_MS;

/** Something about one address. */
const ask = <T>(path: string, until: number) => askService<T>(`address/${path}`, until);

class NotThere extends Error {}

/**
 * Ask the Bitcoin services. They take turns, as each only answers so many questions, and one that
 * doesn't answer leaves it to the other.
 */
async function askService<T>(path: string, until: number): Promise<T> {
  const first = turn++;
  let error: Error | undefined;
  for (let round = 0; round < ROUNDS; round++) {
    let isBusy = false;
    const inTurn = services().map((_, i, all) => all[(first + i) % all.length]);
    const urls = [...inTurn.filter((u) => !isResting(u)), ...inTurn.filter(isResting)];
    for (const url of urls) {
      const timeLeft = until - Date.now();
      if (timeLeft <= 0) throw error ?? new Error("The Bitcoin services took too long");
      try {
        const res = await fetch(`${url}/${path}`, {
          cache: "no-store",
          signal: AbortSignal.timeout(Math.min(timeLeft, 5_000)),
        });
        if (res.ok) return (await res.json()) as T;
        if (res.status === 404) {
          error = new NotThere("The Bitcoin service doesn't know it");
          continue;
        }
        failedAt.set(url, Date.now());
        isBusy ||= res.status === 429;
        error = new Error(`The Bitcoin service answered HTTP ${res.status}`);
      } catch (err) {
        failedAt.set(url, Date.now());
        error = err as Error;
      }
    }
    if (!isBusy || Date.now() + WAIT_MS > until) break;
    await new Promise((done) => setTimeout(done, WAIT_MS));
  }
  throw error;
}

export interface UsedAddress {
  address: string;
  sats: bigint;
  transactions: number;
}

/** One transaction by its number, or null when neither service knows it. */
export async function readTransaction(
  txid: string,
  until: number
): Promise<AnyBitcoinTransaction | null> {
  try {
    const tx = await askService<AnyBitcoinTransaction>(`tx/${txid}`, until);
    if (!Array.isArray(tx?.vout) || !Array.isArray(tx.vin)) {
      throw new Error("The Bitcoin service gave no transaction");
    }
    return tx;
  } catch (err) {
    if (err instanceof NotThere) return null;
    throw err;
  }
}

/** What an address holds, and how often it was used. */
export async function readAddress(address: string, until: number): Promise<UsedAddress> {
  const { chain_stats: stats } = await ask<{ chain_stats?: Stats }>(address, until);
  if (!Number.isSafeInteger(stats?.funded_txo_sum) || !Number.isSafeInteger(stats?.spent_txo_sum)) {
    throw new Error("The Bitcoin service gave no balance");
  }
  return {
    address,
    sats: BigInt(stats!.funded_txo_sum) - BigInt(stats!.spent_txo_sum),
    transactions: stats!.tx_count,
  };
}

/**
 * Wallets hand out up to twenty addresses that nothing comes in on before they stop, and use
 * the ones for change one by one.
 */
const GAP: Record<Chain, number> = { 0: 20, 1: 10 };
const MAX_ADDRESSES = 1000;

async function readAll(addresses: string[], until: number): Promise<UsedAddress[]> {
  const found: UsedAddress[] = [];
  const { count, error } = await inParallel(addresses, AT_ONCE, until, async (address, i) => {
    found[i] = await readAddress(address, until);
  });
  // Without one of them, the wallet would seem to hold less than it does.
  if (count < addresses.length) throw error ?? new Error("The Bitcoin services took too long");
  return found;
}

/** Every address of a wallet that was ever used. The services are only asked about addresses. */
export async function scanWallet(text: string, until: number): Promise<UsedAddress[]> {
  const key = readWalletKey(text);
  if (!key) throw new Error("That isn't the key of a Bitcoin wallet");
  const parts = await Promise.all(
    CHAINS.map(async (chain) => {
      const used: UsedAddress[] = [];
      let unused = 0;
      for (let from = 0; unused < GAP[chain];) {
        if (from >= MAX_ADDRESSES) throw new Error("This wallet has too many addresses");
        const next = deriveAddresses(key, chain, from, GAP[chain] - unused);
        for (const one of await readAll(next, until)) {
          unused = one.transactions > 0 ? 0 : unused + 1;
          if (one.transactions > 0) used.push(one);
        }
        from += next.length;
      }
      return used;
    })
  );
  return parts.flat();
}

const FIRST_ONES = 5;

/**
 * The key as Folioheron keeps it, with the kind of address the wallet uses. Null when it was never
 * used, so that nobody can tell.
 */
export async function settleKey(text: string, until: number): Promise<string | null> {
  const found = readWalletKey(text);
  if (!found) return null;
  const options = possibleKeys(found);
  if (options.length === 1) return text.trim();
  for (const option of options) {
    const first = await readAll(deriveAddresses(option, 0, 0, FIRST_ONES), until);
    if (first.some((a) => a.transactions > 0)) return writeWalletKey(option.key, option.kind);
  }
  return null;
}

const PAGE = 25;

/** The confirmed transactions of an address, the latest first. */
async function listTransactions(address: string, pages: number, until: number) {
  const found: BitcoinTransaction[] = [];
  for (let page = 0; page < pages && Date.now() < until; page++) {
    const last = found.at(-1)?.txid;
    const list = await ask<BitcoinTransaction[]>(
      `${address}/txs/chain${last ? `/${last}` : ""}`,
      until
    );
    if (!Array.isArray(list)) throw new Error("The Bitcoin service gave no transactions");
    found.push(...list);
    if (list.length < PAGE) return { found, hasMore: false };
  }
  return { found, hasMore: true };
}

const PAGES = 20;
const PAGES_IN_WALLET = 4;

/**
 * The past of an address or of a whole wallet, the latest first, with the addresses that are
 * part of it. When there is too much, it stops at the moment from which everything was read.
 */
export async function readTransactions(text: string, until: number) {
  const used = readWalletKey(text) ? await scanWallet(text, until) : null;
  const addresses = used ? used.map((u) => u.address) : [text];
  const pages = used ? PAGES_IN_WALLET : PAGES;
  const byId = new Map<string, BitcoinTransaction>();
  let cut = 0;
  const { count, error } = await inParallel(addresses, AT_ONCE, until, async (address) => {
    const { found, hasMore } = await listTransactions(address, pages, until);
    for (const tx of found) byId.set(tx.txid, tx);
    if (hasMore) cut = Math.max(cut, found.at(-1)?.status.block_time ?? Infinity);
  });
  if (count < addresses.length) throw error ?? new Error("The Bitcoin services took too long");
  const transactions = [...byId.values()]
    .filter((tx) => tx.status.block_time >= cut)
    .sort((a, b) => b.status.block_time - a.status.block_time);
  return { transactions, mine: new Set(addresses), hasMore: cut > 0 };
}

/**
 * What a transaction pays for each unit of its size to be written down within about half an hour,
 * in the smallest part of a bitcoin.
 */
export async function readBitcoinRate(): Promise<number> {
  const ask = async (url: string) => {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6_000) });
    if (!res.ok) throw new Error(`The Bitcoin service answered HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  };
  const [first, second] = services();
  const rate = await ask(`${first}/v1/fees/recommended`).then(
    (fees) => fees.halfHourFee,
    async (err) => {
      if (!second) throw err;
      // How many blocks to wait, and what that costs. One comes about every ten minutes.
      return (await ask(`${second}/fee-estimates`))["3"];
    }
  );
  if (typeof rate !== "number" || !(rate > 0)) throw new Error("Bitcoin named no fee");
  return rate;
}

/** The newest block. Either service knows it, so the second is asked when the first doesn't answer. */
export async function readTip(): Promise<{ height: number; at: number; difficulty?: number }> {
  let error: unknown;
  for (const url of services()) {
    try {
      const res = await fetch(`${url}/blocks`, {
        cache: "no-store",
        signal: AbortSignal.timeout(6_000),
      });
      if (!res.ok) throw new Error(`The Bitcoin service answered HTTP ${res.status}`);
      const [block] = (await res.json()) as Array<{
        height?: number;
        timestamp?: number;
        difficulty?: number;
      }>;
      if (!Number.isSafeInteger(block?.height) || !Number.isSafeInteger(block?.timestamp)) {
        throw new Error("The Bitcoin service named no block");
      }
      const difficulty = block.difficulty! > 0 ? block.difficulty : undefined;
      return { height: block.height!, at: block.timestamp! * 1000, difficulty };
    } catch (err) {
      error = err;
    }
  }
  throw error;
}
