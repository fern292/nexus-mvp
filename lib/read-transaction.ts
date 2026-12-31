import { decodeFunctionData, erc20Abi, hexToBigInt, parseAbi, type Address, type Hex } from "viem";
import { ApiError } from "@/lib/api-error";
import { type AnyBitcoinTransaction, readTransaction } from "@/lib/bitcoin-network";
import { cleanLabel, client } from "@/lib/chain";
import {
  NOTHING_LAMPORTS,
  solanaChanges,
  type SolanaTransaction,
  VERSION,
} from "@/lib/coin-history";
import { askInTurn, askSolana, solanaUrls } from "@/lib/coin-wallets";
import { feeOf } from "@/lib/fees";
import { logError } from "@/lib/log";
import { keysAt, marketCoins } from "@/lib/market-data";
import { BITCOIN, keyOf, type Network, NETWORKS, SOLANA } from "@/lib/networks";
import { APPS } from "@/lib/permissions";
import { getPricesOn, getSymbols } from "@/lib/prices";
import { isSame, PUBLISHED } from "@/lib/read-address";
import { listedTokens, tokensElsewhere } from "@/lib/token-search";
import type { Change, TransactionAnswer, TransactionLink } from "@/lib/transaction";

const TIME_TO_READ_MS = 20_000;
const MAX_CHANGES = 12;
const MAX_CONTRACTS = 40;
const NOBODY = `0x${"0".repeat(40)}`;

const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
/** Many things of one kind, as in a collection where some are the same. */
const TRANSFER_SINGLE = "0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62";
/** ETH that was turned into WETH, and back. */
const WRAPPED = "0xe1fffcc4923d04b559f4d29a8bfc6cda04eb5b0d3c460751c2402c5c5cc9109c";
const UNWRAPPED = "0x7fcf532c15f0a6db0bd6d0e038bea71d30d808c7d98cb3bf7268a95bf5081b65";

const PERMISSIONS = parseAbi([
  "function approve(address spender, uint256 amount)",
  "function increaseAllowance(address spender, uint256 amount)",
  "function setApprovalForAll(address spender, bool isAllowed)",
]);
/** Nobody has this much of anything, so it stands for "as much as you like". */
const NO_LIMIT = BigInt(2) ** BigInt(95);

const notThere = () =>
  new ApiError(
    404,
    "This network doesn't know that transaction. If you just sent it, try again in a minute."
  );

type Raw = Omit<Change, "usd">;

/** The sender's own changes first, and then the largest. */
function inOrder(changes: Change[], sender: string | null): Change[] {
  const size = (c: Change) => (c.isKnown ? Math.abs(c.usd ?? 0) : -1);
  return [...changes].sort(
    (a, b) => Number(b.who === sender) - Number(a.who === sender) || size(b) - size(a)
  );
}

/** Puts prices of that day next to the amounts, and names next to the addresses. */
async function finish(
  place: { id: number; name: string; native: { contract: string; symbol: string } },
  found: Pick<TransactionAnswer, "state" | "at" | "sender"> &
    Partial<TransactionAnswer> & { raw: Raw[]; feePaid: number }
): Promise<TransactionAnswer> {
  const { raw, feePaid, ...rest } = found;
  const { native } = place;
  // Whoever makes a coin up can also make a price up, so only checked ones have a value.
  const contracts = [
    ...new Set([native.contract, ...raw.filter((c) => c.isKnown).map((c) => c.contract)]),
  ].slice(0, MAX_CONTRACTS);
  const day = new Date(new Date(found.at ?? Date.now()).toISOString().slice(0, 10));
  const prices = await getPricesOn(contracts, day).catch((err: unknown) => {
    logError("[transaction] Prices failed:", err);
    return new Map<string, number>();
  });
  const worth = (contract: string, amount: number) => {
    const price = prices.get(contract);
    return price === undefined ? null : amount * price;
  };
  const changes = inOrder(
    raw.map((c) => ({
      ...c,
      usd: c.isKnown && !c.isCollectible ? worth(c.contract, c.amount) : null,
    })),
    found.sender
  );
  const shown = changes.slice(0, MAX_CHANGES);
  const addresses = [found.sender, found.permission?.spender, ...shown.map((c) => c.who)];
  const names: Record<string, string> = {};
  for (const address of addresses) {
    if (!address) continue;
    const name =
      PUBLISHED.find((p) => isSame(p.address, address))?.name ?? APPS[address.toLowerCase()];
    if (name) names[address] = name;
  }
  return {
    network: place.id,
    networkName: place.name,
    changes: shown,
    more: changes.length - shown.length,
    fee:
      feePaid > 0
        ? { amount: feePaid, symbol: native.symbol, usd: worth(native.contract, feePaid) }
        : null,
    permission: null,
    isEmptyMove: false,
    isIncomplete: false,
    mayHaveChange: false,
    names,
    ...rest,
  };
}

// ---- Ethereum, and the networks that work like it

interface Token {
  contract: string;
  symbol: string;
  decimals: number;
  isKnown: boolean;
}

/** What the coins at these contracts are called. Those on no list say it themselves. */
async function readTokens(network: Network, addresses: string[]): Promise<Map<string, Token>> {
  const [ethereum, others, market] = await Promise.all([
    listedTokens(),
    tokensElsewhere(),
    marketCoins(),
  ]);
  const checked = new Map([...others, ...ethereum].map((t) => [t.contract, t]));
  const onMarket = new Set(market.map((c) => c.contract));
  const found = new Map<string, Token>();
  const unknown: string[] = [];
  for (const address of addresses) {
    const own = network.tokens.find((t) => t.address === address);
    const contract = keyOf(network, address);
    const listed = own ?? checked.get(contract);
    if (!listed) {
      unknown.push(address);
      continue;
    }
    const symbol = own?.lentOn ? `${own.symbol} (${own.lentOn})` : listed.symbol;
    found.set(address, { contract, symbol, decimals: listed.decimals, isKnown: true });
  }
  if (unknown.length === 0) return found;
  const answers = await client(network).multicall({
    contracts: unknown.flatMap((address) => {
      const base = { address: address as Address, abi: erc20Abi } as const;
      return [
        { ...base, functionName: "symbol" } as const,
        { ...base, functionName: "decimals" } as const,
      ];
    }),
  });
  unknown.forEach((address, i) => {
    const [symbol, decimals] = answers.slice(i * 2, i * 2 + 2);
    const contract = keyOf(network, address);
    found.set(address, {
      contract,
      symbol: symbol.status === "success" ? cleanLabel(symbol.result) : "",
      decimals: decimals.status === "success" ? Number(decimals.result) : 0,
      isKnown: onMarket.has(contract),
    });
  });
  return found;
}

/** Adds up what everybody gave and got of each thing. */
class Sums {
  private sums = new Map<string, { who: string; what: string; amount: bigint }>();
  move(what: string, from: string | null, to: string | null, amount: bigint) {
    if (from) this.add(from, what, -amount);
    if (to) this.add(to, what, amount);
  }
  private add(who: string, what: string, amount: bigint) {
    if (who === NOBODY) return;
    const key = `${who} ${what}`;
    const sum = this.sums.get(key) ?? { who, what, amount: BigInt(0) };
    sum.amount += amount;
    this.sums.set(key, sum);
  }
  of = (who: string, what: string) => this.sums.get(`${who} ${what}`)?.amount ?? BigInt(0);
  list = () => [...this.sums.values()].filter((s) => s.amount !== BigInt(0));
}

const NATIVE = "native coin";
/** Sending coins and giving permission, which never bring anything back. */
const SIMPLE = /^0x($|a9059cbb|095ea7b3|39509351|a22cb465)/;
const addressIn = (topic: string) => `0x${topic.slice(-40)}`.toLowerCase();

interface Log {
  address: string;
  topics: string[];
  data: Hex;
}

/** What the events of a transaction say was moved. `isEmpty` is when they only moved nothing. */
function addLogs(sums: Sums, logs: Log[], network: Network) {
  const wrapped = network.tokens.find((t) => t.symbol === network.wrapped)?.address;
  const collections = new Set<string>();
  let empty = 0;
  let moved = 0;
  for (const { address, topics, data } of logs) {
    const contract = address.toLowerCase();
    // The network's own coin, which is in the balances as well.
    if (contract === network.nativeAddress) continue;
    if (topics[0] === TRANSFER && (topics.length === 3 || topics.length === 4)) {
      const isOne = topics.length === 4;
      if (isOne) collections.add(contract);
      const amount = isOne ? BigInt(1) : data === "0x" ? BigInt(0) : hexToBigInt(data);
      if (amount === BigInt(0)) empty++;
      else moved++;
      sums.move(contract, addressIn(topics[1]), addressIn(topics[2]), amount);
    } else if (topics[0] === TRANSFER_SINGLE && topics.length === 4) {
      collections.add(contract);
      moved++;
      const amount = hexToBigInt(`0x${data.slice(66, 130) || "0"}`);
      sums.move(contract, addressIn(topics[2]), addressIn(topics[3]), amount);
    } else if (contract === wrapped && topics.length === 2) {
      if (topics[0] === WRAPPED) sums.move(contract, null, addressIn(topics[1]), hexToBigInt(data));
      if (topics[0] === UNWRAPPED) {
        sums.move(contract, addressIn(topics[1]), null, hexToBigInt(data));
      }
    }
  }
  return { collections, isEmpty: empty > 0 && moved === 0 };
}

/** The permission a transaction gave or took back, when that is what it was for. */
function readPermission(input: Hex) {
  try {
    const { functionName, args } = decodeFunctionData({ abi: PERMISSIONS, data: input });
    const [spender, given] = args;
    const isTakenBack = functionName !== "increaseAllowance" && !given;
    return {
      spender: spender.toLowerCase(),
      isTakenBack,
      isUnlimited: typeof given === "boolean" ? given : given >= NO_LIMIT,
    };
  } catch {
    // It asked the contract for something else.
    return null;
  }
}

async function readOnEthereum(network: Network, hash: Hex): Promise<TransactionAnswer> {
  const rpc = client(network);
  const ask = <T>(method: string, params: unknown[]) =>
    // The library turns "nothing" into an error, and leaves out what a rollup adds to the fee.
    rpc.request({ method, params } as never) as Promise<T>;
  const [tx, receipt] = await Promise.all([
    ask<{ from: string; to: string | null; value: Hex; input: Hex } | null>(
      "eth_getTransactionByHash",
      [hash]
    ),
    ask<{
      status?: Hex;
      blockNumber: Hex;
      logs: Log[];
      from: string;
      gasUsed: string;
      effectiveGasPrice?: string;
      l1Fee?: string;
    } | null>("eth_getTransactionReceipt", [hash]),
  ]);
  if (!tx) throw notThere();
  const sender = tx.from.toLowerCase();
  if (!receipt) {
    return finish(network, { state: "waiting", at: null, sender, raw: [], feePaid: 0 });
  }
  const block = await ask<{ timestamp: Hex } | null>("eth_getBlockByNumber", [
    receipt.blockNumber,
    false,
  ]);
  if (!block) throw new Error(`${network.name} doesn't know the block`);
  const at = Number(block.timestamp) * 1000;
  const feePaid = feeOf(receipt);
  if (receipt.status === "0x0") {
    return finish(network, { state: "failed", at, sender, raw: [], feePaid });
  }

  const sums = new Sums();
  const value = hexToBigInt(tx.value);
  if (value > BigInt(0)) sums.move(NATIVE, sender, tx.to?.toLowerCase() ?? null, value);
  const { collections, isEmpty } = addLogs(sums, receipt.logs, network);

  // Coins of the network itself that an app sent back are in no event, only in the balance.
  let isIncomplete = false;
  if (receipt.logs.length > 0 && !SIMPLE.test(tx.input)) {
    try {
      const before = `0x${(BigInt(receipt.blockNumber) - BigInt(1)).toString(16)}`;
      const [had, has, first, last] = await Promise.all([
        ask<Hex>("eth_getBalance", [sender, before]),
        ask<Hex>("eth_getBalance", [sender, receipt.blockNumber]),
        ask<Hex>("eth_getTransactionCount", [sender, before]),
        ask<Hex>("eth_getTransactionCount", [sender, receipt.blockNumber]),
      ]);
      const fee =
        BigInt(receipt.gasUsed) * BigInt(receipt.effectiveGasPrice ?? 0) +
        BigInt(receipt.l1Fee ?? 0);
      if (Number(last) - Number(first) === 1) {
        const got = BigInt(has) - BigInt(had) + fee - sums.of(sender, NATIVE);
        if (got > BigInt(0)) sums.move(NATIVE, null, sender, got);
      } else isIncomplete = true;
    } catch (err) {
      logError(`[transaction] Balances on ${network.name} failed:`, err);
      isIncomplete = true;
    }
  }

  const list = sums.list();
  const given = list.length === 0 ? readPermission(tx.input) : null;
  const contracts = new Set(list.map((s) => s.what).filter((w) => w !== NATIVE));
  if (given && tx.to) contracts.add(tx.to.toLowerCase());
  const tokens = await readTokens(network, [...contracts].slice(0, MAX_CONTRACTS));
  const raw = list.flatMap(({ who, what, amount }): Raw[] => {
    const token =
      what === NATIVE
        ? { ...network.native, isKnown: true }
        : (tokens.get(what) ?? {
            contract: keyOf(network, what),
            symbol: "",
            decimals: 0,
            isKnown: false,
          });
    const isCollectible = collections.has(what);
    return [
      {
        who,
        contract: token.contract,
        symbol: token.symbol,
        amount: Number(amount) / 10 ** (isCollectible ? 0 : token.decimals),
        isKnown: token.isKnown,
        isCollectible,
      },
    ];
  });
  return finish(network, {
    state: "done",
    at,
    sender,
    raw,
    feePaid,
    isEmptyMove: isEmpty,
    isIncomplete: isIncomplete && raw.some((c) => c.who === sender && c.amount < 0),
    permission: given && { ...given, symbol: tokens.get(tx.to!.toLowerCase())?.symbol ?? "" },
  });
}

// ---- Bitcoin

/** The first years also paid to keys without an address. The receivers of that have none at all. */
const OLD_SENDER = "old";

/** All of its senders count as one, as nearly always it is a single wallet. */
export function bitcoinChanges({ vin, vout }: AnyBitcoinTransaction) {
  const paid = new Map<string, number>();
  for (const { prevout } of vin) {
    if (!prevout) continue;
    const who = prevout.scriptpubkey_address ?? OLD_SENDER;
    paid.set(who, (paid.get(who) ?? 0) + prevout.value);
  }
  const [sender = null] = [...paid].sort((a, b) => b[1] - a[1]).map(([who]) => who);
  const got = new Map<string, number>();
  for (const { scriptpubkey_address: who = "", value } of vout) {
    if (value > 0 && !paid.has(who)) got.set(who, (got.get(who) ?? 0) + value);
  }
  return { sender, got };
}

async function readOnBitcoin(txid: string): Promise<TransactionAnswer> {
  const tx = await readTransaction(txid, Date.now() + TIME_TO_READ_MS);
  if (!tx) throw notThere();
  const { sender, got } = bitcoinChanges(tx);
  const { contract, symbol } = BITCOIN.native;
  const change = (who: string, sats: number): Raw => ({
    ...{ who, contract, symbol, isKnown: true, isCollectible: false },
    amount: sats / 1e8,
  });
  const total = [...got.values()].reduce((sum, sats) => sum + sats, 0);
  const isDone = tx.status.confirmed;
  return finish(BITCOIN, {
    state: isDone ? "done" : "waiting",
    at: isDone && tx.status.block_time ? tx.status.block_time * 1000 : null,
    sender,
    raw: [
      ...(sender !== null && total > 0 ? [change(sender, -total)] : []),
      ...[...got].map(([who, sats]) => change(who, sats)),
    ],
    feePaid: sender === null ? 0 : tx.fee / 1e8,
    // With change that went back to where it came from, there is none left to find.
    mayHaveChange:
      sender !== null &&
      got.size > 1 &&
      !tx.vout.some((o) =>
        tx.vin.some((v) => v.prevout?.scriptpubkey_address === (o.scriptpubkey_address ?? "-"))
      ),
  });
}

// ---- Solana

async function readOnSolana(signature: string): Promise<TransactionAnswer> {
  const until = Date.now() + TIME_TO_READ_MS;
  const tx = await askInTurn(solanaUrls(), (url) =>
    askSolana<SolanaTransaction | null>(
      url,
      "getTransaction",
      [signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: VERSION }],
      { tries: 2, until, canBeNothing: true }
    )
  );
  if (!tx) throw notThere();
  const sender = tx.transaction.message.accountKeys[0].pubkey;
  const at = tx.blockTime ? tx.blockTime * 1000 : null;
  const feePaid = tx.meta.fee / 1e9;
  if (tx.meta.err) return finish(SOLANA, { state: "failed", at, sender, raw: [], feePaid });

  const mints = [...(tx.meta.preTokenBalances ?? []), ...(tx.meta.postTokenBalances ?? [])];
  const found = await keysAt([...new Set(mints.map((b) => b.mint))]);
  const keys = new Map([...found].map(([mint, { contract }]) => [mint, contract]));
  const known = new Set(keys.values());
  const sol = SOLANA.native.contract;
  const coins = await marketCoins();
  const symbols = new Map(coins.map((c) => [c.contract, c.symbol]));
  const missing = [...known].filter((contract) => !symbols.has(contract) && contract !== sol);
  if (missing.length > 0) {
    for (const [contract, symbol] of await getSymbols(missing)) symbols.set(contract, symbol);
  }
  const all = [...solanaChanges(tx, keys)].flatMap(([contract, own]) =>
    [...own]
      .filter(([, amount]) => Math.abs(amount) > 1e-9)
      .map(([who, amount]): Raw => ({
        ...{ who, contract, amount, isCollectible: false },
        symbol: contract === sol ? SOLANA.native.symbol : (symbols.get(contract) ?? ""),
        isKnown: contract === sol || known.has(contract),
      }))
  );
  // Deposits for keeping an account and tips would only distract from what it was about.
  const real = all.filter(
    (c) => c.contract !== sol || Math.abs(c.amount) >= NOTHING_LAMPORTS / 1e9
  );
  return finish(SOLANA, { state: "done", at, sender, raw: real.length > 0 ? real : all, feePaid });
}

/** What a transaction did. Nothing is saved. Throws when the network doesn't answer. */
export function readAnyTransaction({ network, hash }: TransactionLink): Promise<TransactionAnswer> {
  if (network === BITCOIN.id) return readOnBitcoin(hash);
  if (network === SOLANA.id) return readOnSolana(hash);
  return readOnEthereum(
    NETWORKS.find((n) => n.id === network)!,
    hash as Hex
  );
}
