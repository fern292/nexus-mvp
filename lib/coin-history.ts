import { CHAINS, deriveAddresses, readWalletKey } from "@/lib/bitcoin-keys";
import { type BitcoinTransaction, type Output, readTransactions } from "@/lib/bitcoin-network";
import {
  askAboutStakes,
  askInTurn,
  askSolana,
  PUBLIC_SOLANA,
  solanaUrls,
  TOKEN_PROGRAMS,
  type TokenAccount,
  WRAPPED_SOL,
} from "@/lib/coin-wallets";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { keysAt } from "@/lib/market-data";
import { BITCOIN, SOLANA } from "@/lib/networks";
import { readStakeRewards } from "@/lib/stake-rewards";
import type { Step } from "@/lib/wallet-history";

/** What happened in a wallet, and the first day it goes back to when there is more. */
interface Past {
  steps: Step[];
  since: string | null;
  unread: string[];
  /** What staked coins earned, which is in no transaction. Null when it couldn't be read. */
  rewards?: Awaited<ReturnType<typeof readStakeRewards>> | null;
}

const dayOf = (seconds: number) => new Date(seconds * 1000).toISOString().slice(0, 10);

/** Reading stops here, in time for an answer within the minute there is for one. */
const TIME_TO_READ_MS = 40_000;
/** For the few days since the last look, which have to fit in a check of many things. */
const QUICK_READ_MS = 15_000;

/** What a wallet outside Ethereum paid for its transactions, each in the network's coin. */
export async function readCoinFees(address: string, place: typeof BITCOIN | typeof SOLANA) {
  const until = Date.now() + TIME_TO_READ_MS;
  if (place === BITCOIN) {
    const { transactions, mine, hasMore } = await readTransactions(address, until);
    const last = transactions.at(-1);
    return {
      paid: transactions.flatMap((tx) => {
        const sats = bitcoinFee(mine, tx);
        return sats > 0 ? [{ day: dayOf(tx.status.block_time), amount: sats / 1e8 }] : [];
      }),
      since: hasMore && last ? dayOf(last.status.block_time) : null,
    };
  }
  const { transactions, hasMore } = await askInTurn(solanaUrls(), (url) =>
    listSolana(url, address, until)
  );
  const oldest = Math.min(...transactions.map((t) => t.blockTime));
  return {
    // Whoever comes first in a transaction pays for it.
    paid: transactions
      .filter((t) => t.transaction.message.accountKeys[0].pubkey === address)
      .map((t) => ({ day: dayOf(t.blockTime), amount: t.meta.fee / 1e9 })),
    since: hasMore && transactions.length > 0 ? dayOf(oldest) : null,
  };
}

// ---- Bitcoin

/** The part of a transaction's fee this wallet paid, in satoshis. Others can have paid with it. */
export function bitcoinFee(mine: Set<string>, { vin, fee }: BitcoinTransaction): number {
  const paid = vin.flatMap((v) => v.prevout ?? []);
  const sum = (outputs: Output[]) => outputs.reduce((total, o) => total + o.value, 0);
  const own = sum(paid.filter((o) => mine.has(o.scriptpubkey_address ?? "")));
  return own > 0 ? (fee * own) / sum(paid) : 0;
}

/**
 * What a transaction did to a wallet. Bitcoin has no swaps: coins come in, or go out. The ones
 * that went to each of someone's own wallets are told apart from the rest, and so is the fee.
 * `mine` has the addresses of this wallet, and `own` the wallet each address they have is of.
 */
export function bitcoinSteps(
  mine: Set<string>,
  tx: BitcoinTransaction,
  own: Map<string, string>
): Step[] {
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
  const isMine = (o: Output) => mine.has(o.scriptpubkey_address ?? "");
  const back = sum(tx.vout.filter(isMine));
  const from = senders.map((s) => own.get(s) ?? "");
  if (!senders.some((s) => mine.has(s))) return back > 0 ? [step(back, from, [])] : [];

  const spent = sum(tx.vin.flatMap((v) => (v.prevout && isMine(v.prevout) ? [v.prevout] : [])));
  // More than one person can pay in one transaction, and only this part is known to be theirs.
  if (back > spent) return [step(back - spent, from, [])];
  if (senders.some((s) => !mine.has(s))) return [step(back - spent, [], [""])];
  const others = new Map<string, number>();
  for (const output of tx.vout) {
    if (isMine(output) || output.value === 0) continue;
    const key = own.get(output.scriptpubkey_address ?? "") ?? "";
    others.set(key, (others.get(key) ?? 0) + output.value);
  }
  return [...others].map(([to, sats]) => step(-sats, [], [to]));
}

async function readBitcoinPast(wallet: string, own: Map<string, string>): Promise<Past> {
  const { transactions, mine, hasMore } = await readTransactions(
    wallet,
    Date.now() + TIME_TO_READ_MS
  );
  const last = transactions.at(-1);
  return {
    steps: transactions.flatMap((tx) => bitcoinSteps(mine, tx, own)),
    since: hasMore && last ? dayOf(last.status.block_time) : null,
    unread: [],
  };
}

/** How many addresses of each of someone's other whole wallets a move is recognized by. */
const KNOWN_ADDRESSES = 100;

/** The wallet each address belongs to. That is the address itself, except in whole wallets. */
function walletsByAddress(wallets: Set<string>): Map<string, string> {
  const own = new Map<string, string>();
  for (const wallet of wallets) {
    const key = readWalletKey(wallet);
    const addresses = key
      ? CHAINS.flatMap((chain) => deriveAddresses(key, chain, 0, KNOWN_ADDRESSES))
      : [wallet];
    for (const address of addresses) own.set(address, wallet);
  }
  return own;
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
    signatures: string[];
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
export const NOTHING_LAMPORTS = 5_000_000;
/** The newest kind of transaction that can be read. */
export const VERSION = 1;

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
 * How much more or less everyone had after a transaction, by coin. What is in an account for a
 * token belongs to its owner, and wrapped SOL counts as SOL. The fee isn't in it.
 */
export function solanaChanges(
  { meta, transaction }: SolanaTransaction,
  keys: Map<string, string>,
  whose: (account: string) => string = (account) => account
): Map<string, Map<string, number>> {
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
    const who = holders.get(i) ?? whose(account);
    // Whoever pays for the transaction comes first. That is a cost, not a sale.
    const lamports = meta.postBalances[i] - meta.preBalances[i] + (i === 0 ? meta.fee : 0);
    if (lamports !== 0) add(sol, who, lamports / 1e9);
  });
  return changes;
}

/**
 * What a transaction did to someone's wallet. SOL that went into their own staking or token
 * accounts is still theirs, which also takes care of wrapped SOL. `keys` has what Folioheron stores
 * each token under.
 */
export function solanaStep(
  owner: string,
  tx: SolanaTransaction,
  staked: Set<string>,
  keys: Map<string, string>
): Step {
  const sol = SOLANA.native.contract;
  const changes = solanaChanges(tx, keys, (account) => (staked.has(account) ? owner : account));
  const step: Step = { day: dayOf(tx.blockTime), net: new Map(), from: [], to: [] };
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

async function listSolana(url: string, owner: string, until: number, from = 0) {
  const ask: Ask = <T>(method: string, params: unknown[]) =>
    askSolana<T>(url, method, params, { tries: RETRIES, until });
  const lists = await Promise.all(
    TOKEN_PROGRAMS.map((programId) =>
      ask<{ value: TokenAccount[] }>("getTokenAccountsByOwner", [
        owner,
        { programId },
        { encoding: "jsonParsed" },
      ])
    )
  );
  // Tokens can come in without the wallet itself being named, only its account for that token.
  const holding = lists.flatMap((l) => l.value);
  const known = await keysAt(holding.map((a) => a.account.data.parsed.info.mint));
  const tokenAccounts = holding
    .filter((a) => known.has(a.account.data.parsed.info.mint))
    .map((a) => a.pubkey);

  const accounts = [owner, ...tokenAccounts];
  // The public service only has the way that takes a question for each transaction.
  const pages =
    url === PUBLIC_SOLANA
      ? null
      : await readPages(url, accounts, until, from).catch((err: unknown) => {
          logError("[wallets] Reading Solana by the page failed:", err);
          return null;
        });
  return pages ?? readOneByOne(ask, accounts, until, from);
}

const PAGE = 100;
const MAX_PAGES = 5;
const MAX_PAGED_ACCOUNTS = 15;

/** What Alchemy offers: a hundred whole transactions of an account at a time. */
async function readPages(url: string, accounts: string[], until: number, from: number) {
  const byId = new Map<string, SolanaTransaction>();
  let cut = 0;
  const asked = accounts.slice(0, MAX_PAGED_ACCOUNTS);
  const { count, error } = await inParallel(asked, 2, until, async (account, i) => {
    let paginationToken: string | undefined;
    let last = Infinity;
    // Most of what happens names the wallet itself, which comes first.
    for (let page = 0; page < (i === 0 ? MAX_PAGES : 2); page++) {
      const answer = await askSolana<{
        data: SolanaTransaction[];
        paginationToken?: string | null;
      }>(
        url,
        "getTransactionsForAddress",
        [
          account,
          {
            transactionDetails: "full",
            encoding: "jsonParsed",
            maxSupportedTransactionVersion: VERSION,
            limit: PAGE,
            sortOrder: "desc",
            filters: { status: "succeeded" },
            ...(paginationToken && { paginationToken }),
          },
        ],
        { tries: RETRIES, until, timeout: 20_000 }
      );
      for (const tx of answer.data) {
        if (!tx.blockTime) continue;
        byId.set(tx.transaction.signatures[0], tx);
        last = tx.blockTime;
      }
      paginationToken = answer.paginationToken ?? undefined;
      if (!paginationToken) return;
      if (last < from) break;
    }
    if (Number.isFinite(last)) cut = Math.max(cut, last);
  });
  if (count < asked.length) throw error ?? new Error("Solana took too long");
  const transactions = [...byId.values()]
    .filter((t) => t.blockTime >= cut)
    .sort((x, y) => y.blockTime - x.blockTime);
  return { transactions, hasMore: cut > 0 || asked.length < accounts.length };
}

type Ask = <T>(method: string, params: unknown[]) => Promise<T>;

/** What every Solana service offers: a list of signatures, and then each transaction. */
async function readOneByOne(ask: Ask, all: string[], until: number, from: number) {
  const accounts = all.slice(0, MAX_TOKEN_ACCOUNTS + 1);
  const times = new Map<string, number>();
  let cut = 0;
  let hasMore = accounts.length < all.length;
  const asked = await inParallel(accounts, AT_ONCE, until, async (account) => {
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
    .filter(([, time]) => time >= Math.max(cut, from))
    .sort(([, a], [, b]) => b - a)
    .map(([signature]) => signature);
  if (asked.count < accounts.length) throw asked.error ?? new Error("Solana took too long");
  const transactions: SolanaTransaction[] = [];
  const { count, error } = await inParallel(
    latest.slice(0, MAX_TRANSACTIONS),
    AT_ONCE,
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
    hasMore: hasMore || count < latest.length,
  };
}

async function readSolanaPast(owner: string, from?: string): Promise<Past> {
  const until = Date.now() + (from ? QUICK_READ_MS : TIME_TO_READ_MS);
  const start = from ? Date.parse(from) / 1000 : 0;
  const asked = askAboutStakes(owner, { tries: RETRIES, until });
  const [{ transactions, hasMore }, stakes, rewards] = await Promise.all([
    askInTurn(solanaUrls(), (url) => listSolana(url, owner, until, start)),
    asked,
    from
      ? undefined
      : asked
          .then((found) =>
            readStakeRewards(
              found.map((s) => s.pubkey),
              until
            )
          )
          .catch((err: unknown) => {
            logError("[wallets] Reading staking rewards failed:", err);
            return null;
          }),
  ]);
  const mints = transactions.flatMap(({ meta }) =>
    [...(meta.preTokenBalances ?? []), ...(meta.postTokenBalances ?? [])].map((b) => b.mint)
  );
  const found = await keysAt([...new Set(mints)]);
  const keys = new Map([...found].map(([mint, { contract }]) => [mint, contract]));
  const staked = stakeAccounts(
    owner,
    transactions,
    stakes.map((s) => s.pubkey)
  );
  const oldest = Math.min(...transactions.map((t) => t.blockTime));
  return {
    steps: transactions.map((t) => solanaStep(owner, t, staked, keys)),
    since: hasMore && transactions.length > 0 ? dayOf(oldest) : null,
    unread: [],
    rewards,
  };
}

/**
 * Everything that went in and out of a wallet outside Ethereum. `own` has the addresses of this
 * person's wallets. With `from`, a day, Solana's may stop once it is back there, and leaves rewards
 * out. Throws when its network can't be read.
 */
export const readCoinHistory = (
  address: string,
  place: typeof BITCOIN | typeof SOLANA,
  own: Set<string>,
  from?: string
): Promise<Past> =>
  place === BITCOIN
    ? readBitcoinPast(address, walletsByAddress(own))
    : readSolanaPast(address, from);
