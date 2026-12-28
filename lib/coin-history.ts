import {
  askInTurn,
  askSolana,
  bitcoinUrls,
  solanaUrls,
  STAKE_PROGRAM,
  TOKEN_PROGRAMS,
  type TokenAccount,
  WITHDRAWER_AT,
  WRAPPED_SOL,
} from "@/lib/coin-wallets";
import { keysAt } from "@/lib/market-data";
import { BITCOIN, SOLANA } from "@/lib/networks";
import type { Step } from "@/lib/wallet-history";

/** What happened in a wallet, and the first day it goes back to when there is more. */
interface Past {
  steps: Step[];
  since: string | null;
  unread: string[];
}

const dayOf = (seconds: number) => new Date(seconds * 1000).toISOString().slice(0, 10);

/** Reading stops here, in time for an answer within the minute there is for one. */
const TIME_TO_READ_MS = 35_000;

// ---- Bitcoin

interface Output {
  scriptpubkey_address?: string;
  value: number;
}
export interface BitcoinTransaction {
  txid: string;
  vin: Array<{ prevout: Output | null }>;
  vout: Output[];
  status: { block_time: number };
}

const BITCOIN_PAGE = 25;
const BITCOIN_PAGES = 20;

/** The confirmed transactions of an address, the latest first. */
async function listBitcoin(url: string, address: string, until: number) {
  const found: BitcoinTransaction[] = [];
  for (let page = 0; page < BITCOIN_PAGES && Date.now() < until; page++) {
    const last = found.at(-1)?.txid;
    const res = await fetch(`${url}/address/${address}/txs/chain${last ? `/${last}` : ""}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`The Bitcoin service answered HTTP ${res.status}`);
    const list = (await res.json()) as BitcoinTransaction[];
    if (!Array.isArray(list)) throw new Error("The Bitcoin service gave no transactions");
    found.push(...list);
    if (list.length < BITCOIN_PAGE) return { found, hasMore: false };
  }
  return { found, hasMore: true };
}

/**
 * What a transaction did to an address. Bitcoin has no swaps: coins come in, or go out. The ones
 * that went to each of someone's own wallets are told apart from the rest, and so is the fee.
 */
export function bitcoinSteps(address: string, tx: BitcoinTransaction, own: Set<string>): Step[] {
  const day = dayOf(tx.status.block_time);
  const contract = BITCOIN.native.contract;
  const step = (sats: number, from: string[], to: string[]): Step => ({
    day,
    net: new Map([[contract, sats / 1e8]]),
    from,
    to,
  });
  const senders = tx.vin.map((v) => v.prevout?.scriptpubkey_address ?? "");
  const sum = (outputs: Output[]) => outputs.reduce((total, o) => total + o.value, 0);
  const isMine = (o: Output) => o.scriptpubkey_address === address;
  const back = sum(tx.vout.filter(isMine));
  if (!senders.includes(address)) return back > 0 ? [step(back, senders, [])] : [];

  const spent = sum(tx.vin.flatMap((v) => (v.prevout && isMine(v.prevout) ? [v.prevout] : [])));
  // More than one person can pay in one transaction, and only this part is known to be theirs.
  if (back > spent) return [step(back - spent, senders, [])];
  if (senders.some((s) => s !== address)) return [step(back - spent, [], [""])];
  const others = new Map<string, number>();
  for (const output of tx.vout) {
    if (isMine(output) || output.value === 0) continue;
    const to = output.scriptpubkey_address ?? "";
    const key = own.has(to) ? to : "";
    others.set(key, (others.get(key) ?? 0) + output.value);
  }
  return [...others].map(([to, sats]) => step(-sats, [], [to]));
}

async function readBitcoinPast(address: string, own: Set<string>): Promise<Past> {
  const until = Date.now() + TIME_TO_READ_MS;
  const { found, hasMore } = await askInTurn(bitcoinUrls(), (url) =>
    listBitcoin(url, address, until)
  );
  const last = found.at(-1);
  return {
    steps: found.flatMap((tx) => bitcoinSteps(address, tx, own)),
    since: hasMore && last ? dayOf(last.status.block_time) : null,
    unread: [],
  };
}

// ---- Solana

interface TokenBalance {
  accountIndex: number;
  mint: string;
  owner?: string;
  uiTokenAmount: { amount: string; decimals: number };
}
interface Instruction {
  program?: string;
  parsed?: { type: string; info: Record<string, unknown> } | string;
}
export interface SolanaTransaction {
  blockTime: number;
  meta: {
    err: unknown;
    fee: number;
    preBalances: number[];
    postBalances: number[];
    preTokenBalances?: TokenBalance[] | null;
    postTokenBalances?: TokenBalance[] | null;
    innerInstructions?: Array<{ instructions: Instruction[] }> | null;
  };
  transaction: {
    message: { accountKeys: Array<{ pubkey: string }>; instructions: Instruction[] };
  };
}

const SIGNATURES = 1000;
const MAX_TRANSACTIONS = 300;
const MAX_TOKEN_ACCOUNTS = 40;
const AT_ONCE = 6;
/** For when it is asked too much at once. */
const RETRIES = 3;
/** Tips, deposits for keeping an account, and the grains strangers send around to be noticed. */
const NOTHING_LAMPORTS = 5_000_000;
/** The newest kind of transaction that can be read. */
const VERSION = 1;

/** Accounts where someone's SOL is staked, also those that are gone by now. */
export function stakeAccounts(owner: string, transactions: SolanaTransaction[], known: string[]) {
  const own = new Set(known);
  const oldestFirst = [...transactions].sort((a, b) => a.blockTime - b.blockTime);
  for (const { meta, transaction } of oldestFirst) {
    const inner = (meta.innerInstructions ?? []).flatMap((i) => i.instructions);
    for (const { program, parsed } of [...transaction.message.instructions, ...inner]) {
      if (program !== "stake" || !parsed || typeof parsed === "string") continue;
      const { stakeAccount, newSplitAccount, authorized, withdrawer, withdrawAuthority } =
        parsed.info;
      const holder =
        withdrawAuthority ??
        withdrawer ??
        (authorized as { withdrawer?: string } | undefined)?.withdrawer;
      if (holder === owner && typeof stakeAccount === "string") own.add(stakeAccount);
      if (own.has(String(stakeAccount)) && typeof newSplitAccount === "string") {
        own.add(newSplitAccount);
      }
    }
  }
  return own;
}

/**
 * What a transaction did to someone's wallet. SOL that went into their own staking or token
 * accounts is still theirs, which also takes care of wrapped SOL. `keys` has what Nexus stores
 * each token under.
 */
export function solanaStep(
  owner: string,
  { blockTime, meta, transaction }: SolanaTransaction,
  staked: Set<string>,
  keys: Map<string, string>
): Step {
  const accounts = transaction.message.accountKeys.map((k) => k.pubkey);
  const holders = new Map<number, string>();
  /** By coin and owner, how much more they had after. */
  const changes = new Map<string, Map<string, number>>();
  const add = (coin: string, who: string, amount: number) => {
    const own = changes.get(coin) ?? new Map<string, number>();
    changes.set(coin, own.set(who, (own.get(who) ?? 0) + amount));
  };
  for (const [list, sign] of [
    [meta.preTokenBalances ?? [], -1],
    [meta.postTokenBalances ?? [], 1],
  ] as const) {
    for (const { accountIndex, mint, owner: holder, uiTokenAmount } of list) {
      const who = holder ?? accounts[accountIndex];
      holders.set(accountIndex, who);
      if (mint === WRAPPED_SOL) continue;
      add(
        keys.get(mint) ?? mint,
        who,
        sign * (Number(uiTokenAmount.amount) / 10 ** uiTokenAmount.decimals)
      );
    }
  }
  const sol = SOLANA.native.contract;
  accounts.forEach((account, i) => {
    const who = staked.has(account) ? owner : (holders.get(i) ?? account);
    // Whoever pays for the transaction comes first. That is a cost, not a sale.
    const lamports = meta.postBalances[i] - meta.preBalances[i] + (i === 0 ? meta.fee : 0);
    if (lamports !== 0) add(sol, who, lamports / 1e9);
  });

  const step: Step = { day: dayOf(blockTime), net: new Map(), from: [], to: [] };
  for (const [coin, own] of changes) {
    const amount = own.get(owner) ?? 0;
    // What is left after adding and taking away the same amount can be a hair off nothing.
    if (Math.abs(amount) < (coin === sol ? NOTHING_LAMPORTS / 1e9 : 1e-9)) continue;
    step.net.set(coin, amount);
    // Whoever changed the most the other way is who it came from or went to.
    const [other] = [...own]
      .filter(([who, change]) => who !== owner && change * amount < 0)
      .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a));
    (amount > 0 ? step.from : step.to).push(other?.[0] ?? "");
  }
  return step;
}

async function listSolana(url: string, owner: string, until: number) {
  const ask = <T>(method: string, params: unknown[]) => askSolana<T>(url, method, params, RETRIES);
  const [stakes, ...lists] = await Promise.all([
    ask<Array<{ pubkey: string }>>("getProgramAccounts", [
      STAKE_PROGRAM,
      {
        encoding: "base64",
        dataSlice: { offset: 0, length: 0 },
        filters: [{ memcmp: { offset: WITHDRAWER_AT, bytes: owner } }],
      },
    ]),
    ...TOKEN_PROGRAMS.map((programId) =>
      ask<{ value: TokenAccount[] }>("getTokenAccountsByOwner", [
        owner,
        { programId },
        { encoding: "jsonParsed" },
      ])
    ),
  ]);
  // Tokens can come in without the wallet itself being named, only its account for that token.
  const holding = lists.flatMap((l) => l.value);
  const known = await keysAt(holding.map((a) => a.account.data.parsed.info.mint));
  const tokenAccounts = holding
    .filter((a) => known.has(a.account.data.parsed.info.mint))
    .map((a) => a.pubkey);

  const times = new Map<string, number>();
  let cut = 0;
  let hasMore = tokenAccounts.length > MAX_TOKEN_ACCOUNTS;
  const accounts = [owner, ...tokenAccounts.slice(0, MAX_TOKEN_ACCOUNTS)];
  const asked = await inParallel(accounts, until, async (account) => {
    const list = await ask<Array<{ signature: string; blockTime: number | null; err: unknown }>>(
      "getSignaturesForAddress",
      [account, { limit: SIGNATURES }]
    );
    for (const { signature, blockTime, err } of list) {
      if (blockTime && !err) times.set(signature, blockTime);
    }
    if (list.length === SIGNATURES) {
      cut = Math.max(cut, list.at(-1)!.blockTime ?? 0);
      hasMore = true;
    }
  });
  const latest = [...times]
    .filter(([, time]) => time >= cut)
    .sort(([, a], [, b]) => b - a)
    .map(([signature]) => signature);
  if (asked.count < accounts.length) throw asked.error ?? new Error("Solana took too long");
  const transactions: SolanaTransaction[] = [];
  const { count, error } = await inParallel(
    latest.slice(0, MAX_TRANSACTIONS),
    until,
    async (signature, i) => {
      transactions[i] = await ask<SolanaTransaction>("getTransaction", [
        signature,
        { encoding: "jsonParsed", maxSupportedTransactionVersion: VERSION },
      ]);
    }
  );
  // The latest ones are of use without the rest, as the answer says how far back it goes.
  if (count === 0 && latest.length > 0) throw error ?? new Error("Solana took too long");
  return {
    transactions: transactions.slice(0, count),
    stakes: stakes.map((s) => s.pubkey),
    hasMore: hasMore || count < latest.length,
  };
}

/**
 * Do something for each, a few at a time and in order, until time is up or something fails. Says
 * how many of the first ones are done, without a gap, and what went wrong.
 */
async function inParallel<T>(
  items: T[],
  until: number,
  work: (item: T, i: number) => Promise<void>
) {
  const done = items.map(() => false);
  let next = 0;
  let error: Error | undefined;
  const worker = async () => {
    while (next < items.length && Date.now() < until) {
      const i = next++;
      try {
        await work(items[i], i);
        done[i] = true;
      } catch (err) {
        error ??= err as Error;
        next = items.length;
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  const gap = done.indexOf(false);
  return { count: gap === -1 ? items.length : gap, error };
}

async function readSolanaPast(owner: string): Promise<Past> {
  const until = Date.now() + TIME_TO_READ_MS;
  const { transactions, stakes, hasMore } = await askInTurn(solanaUrls(), (url) =>
    listSolana(url, owner, until)
  );
  const mints = transactions.flatMap(({ meta }) =>
    [...(meta.preTokenBalances ?? []), ...(meta.postTokenBalances ?? [])].map((b) => b.mint)
  );
  const found = await keysAt([...new Set(mints)]);
  const keys = new Map([...found].map(([mint, { contract }]) => [mint, contract]));
  const staked = stakeAccounts(owner, transactions, stakes);
  const oldest = Math.min(...transactions.map((t) => t.blockTime));
  return {
    steps: transactions.map((t) => solanaStep(owner, t, staked, keys)),
    since: hasMore && transactions.length > 0 ? dayOf(oldest) : null,
    unread: [],
  };
}

/**
 * Everything that went in and out of a wallet outside Ethereum. `own` has the addresses of this
 * person's wallets. Throws when its network can't be read.
 */
export const readCoinHistory = (
  address: string,
  place: typeof BITCOIN | typeof SOLANA,
  own: Set<string>
): Promise<Past> => (place === BITCOIN ? readBitcoinPast(address, own) : readSolanaPast(address));
