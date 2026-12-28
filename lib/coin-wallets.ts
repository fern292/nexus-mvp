import { createHash } from "node:crypto";
import { base58, bech32, bech32m, createBase58check } from "@scure/base";
import type { Holding } from "@/lib/chain";
import { keysAt, marketCoins } from "@/lib/market-data";
import { BITCOIN, isEthereumAddress, SOLANA } from "@/lib/networks";
import { getSymbols } from "@/lib/prices";
import { COIN_PREFIX, KNOWN_TOKENS } from "@/lib/tokens";

/** Wallets on networks that don't work the way Ethereum does. They are only ever looked at. */
type Place = typeof BITCOIN | typeof SOLANA;

const sha256 = (bytes: Uint8Array) => new Uint8Array(createHash("sha256").update(bytes).digest());
const base58check = createBase58check(sha256);

function attempt<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** Addresses end in a checksum, so a mistyped one is noticed. */
function isBitcoinAddress(text: string): boolean {
  if (/^bc1/.test(text)) {
    const decoded = attempt(() => bech32.decode(text as `bc1${string}`));
    const newer = attempt(() => bech32m.decode(text as `bc1${string}`));
    const found = decoded ?? newer;
    const data = found && attempt(() => bech32.fromWords(found.words.slice(1)));
    if (!found || !data) return false;
    const [version] = found.words;
    // Version 0 has the older checksum, and every later one the newer.
    return version === 0
      ? decoded !== null && (data.length === 20 || data.length === 32)
      : newer !== null && version <= 16 && data.length >= 2 && data.length <= 40;
  }
  const bytes = attempt(() => base58check.decode(text));
  // 0 is for one key (1...), and 5 for a script (3...).
  return bytes?.length === 21 && (bytes[0] === 0 || bytes[0] === 5);
}

/** A Solana address has no checksum. It is any 32 bytes. */
const isSolanaAddress = (text: string) => attempt(() => base58.decode(text))?.length === 32;

/** The way Nexus keeps a Bitcoin or Solana address. Null when it is neither. */
export function readCoinAddress(input: string): { address: string; place: Place } | null {
  const text = input.trim().replace(/^(bitcoin|solana):/i, "");
  if (text.length > 100) return null;
  // Only the newer kind of Bitcoin address means the same in capitals, as QR codes have it.
  const address = /^BC1[A-Z0-9]+$/.test(text) ? text.toLowerCase() : text;
  if (isBitcoinAddress(address)) return { address, place: BITCOIN };
  return isSolanaAddress(address) ? { address, place: SOLANA } : null;
}

/** The network of a wallet that isn't on Ethereum. */
export const placeOf = (address: string): Place | null =>
  isEthereumAddress(address) ? null : (readCoinAddress(address)?.place ?? null);

/** Ask one service after the other, until one answers. */
export async function askInTurn<T>(urls: string[], ask: (url: string) => Promise<T>): Promise<T> {
  const errors: string[] = [];
  for (const url of urls) {
    try {
      return await ask(url);
    } catch (err) {
      // An address can have a key in it, so only what went wrong is passed on.
      errors.push((err as Error).message);
    }
  }
  throw new Error(errors.join("; "));
}

export const bitcoinUrls = () =>
  process.env.BITCOIN_API_URL
    ? [process.env.BITCOIN_API_URL]
    : ["https://mempool.space/api", "https://blockstream.info/api"];

async function readBitcoin(address: string): Promise<Holding[]> {
  const stats = await askInTurn(bitcoinUrls(), async (url) => {
    const res = await fetch(`${url}/address/${address}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`The Bitcoin service answered HTTP ${res.status}`);
    const { chain_stats: found } = (await res.json()) as {
      chain_stats?: { funded_txo_sum: number; spent_txo_sum: number };
    };
    if (!Number.isSafeInteger(found?.funded_txo_sum) || !Number.isSafeInteger(found?.spent_txo_sum))
      throw new Error("The Bitcoin service gave no balance");
    return found!;
  });
  const balance = BigInt(stats.funded_txo_sum) - BigInt(stats.spent_txo_sum);
  return balance > BigInt(0) ? [{ ...BITCOIN.native, balance: balance.toString() }] : [];
}

export function solanaUrls(): string[] {
  if (process.env.SOLANA_RPC_URL) return [process.env.SOLANA_RPC_URL];
  const key = process.env.ALCHEMY_API_KEY;
  return [
    ...(key ? [`https://solana-mainnet.g.alchemy.com/v2/${key}`] : []),
    "https://api.mainnet-beta.solana.com",
  ];
}

export const TOKEN_PROGRAMS = [
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
];
export const STAKE_PROGRAM = "Stake11111111111111111111111111111111111111";
/** Where a stake account says who may take the coins out. */
export const WITHDRAWER_AT = 44;
export const WRAPPED_SOL = "So11111111111111111111111111111111111111112";

export interface TokenAccount {
  pubkey: string;
  account: {
    data: { parsed: { info: { mint: string; tokenAmount: { amount: string; decimals: number } } } };
  };
}

export async function askSolana<T>(
  url: string,
  method: string,
  params: unknown[],
  /** How often to try again when it was asked too much at once. */
  triesLeft = 0
): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 429 && triesLeft > 0) {
    // The public service says how long to stay away, and starts over for whoever doesn't.
    const seconds = Number(res.headers.get("retry-after")) || 1;
    await new Promise((done) => setTimeout(done, Math.min(seconds, 10) * 1_000));
    return askSolana(url, method, params, triesLeft - 1);
  }
  if (!res.ok) throw new Error(`Solana answered ${method} with HTTP ${res.status}`);
  const { result } = (await res.json()) as { result?: T };
  if (!result) throw new Error(`Solana didn't answer ${method}`);
  return result;
}

/**
 * The SOL, tokens and staked SOL of a wallet. One question at a time, as the public service refuses
 * several in one request. Without one of the answers it would seem to hold less than it does.
 */
async function askAboutOwner(url: string, owner: string) {
  const [balance, stakes, ...tokens] = await Promise.all([
    askSolana<{ value: number }>(url, "getBalance", [owner]),
    askSolana<Array<{ account: { lamports: number } }>>(url, "getProgramAccounts", [
      STAKE_PROGRAM,
      {
        encoding: "base64",
        dataSlice: { offset: 0, length: 0 },
        filters: [{ memcmp: { offset: WITHDRAWER_AT, bytes: owner } }],
      },
    ]),
    ...TOKEN_PROGRAMS.map((programId) =>
      askSolana<{ value: TokenAccount[] }>(url, "getTokenAccountsByOwner", [
        owner,
        { programId },
        { encoding: "jsonParsed" },
      ])
    ),
  ]);
  return {
    lamports: stakes.reduce((sum, s) => sum + BigInt(s.account.lamports), BigInt(balance.value)),
    tokens: tokens.flatMap((t) => t.value.map((a) => a.account.data.parsed.info)),
  };
}

/** "jito-staked-sol" as "Jito Staked Sol". */
const nameFromId = (id: string) =>
  id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

async function readSolana(owner: string): Promise<Holding[]> {
  const { lamports, tokens } = await askInTurn(solanaUrls(), (url) => askAboutOwner(url, owner));
  const byMint = new Map<string, { balance: bigint; decimals: number }>();
  let sol = lamports;
  for (const { mint, tokenAmount } of tokens) {
    const amount = BigInt(tokenAmount.amount);
    if (amount === BigInt(0)) continue;
    if (mint === WRAPPED_SOL) {
      sol += amount;
      continue;
    }
    // One wallet can keep the same token in several accounts.
    const before = byMint.get(mint)?.balance ?? BigInt(0);
    byMint.set(mint, { balance: before + amount, decimals: tokenAmount.decimals });
  }
  const holdings: Holding[] =
    sol > BigInt(0) ? [{ ...SOLANA.native, balance: sol.toString() }] : [];

  // Anyone can make a token with any name. Those that CoinGecko doesn't know are left out.
  const found = await keysAt([...byMint.keys()]);
  const market = new Map((await marketCoins()).map((c) => [c.id, c]));
  const unnamed = [...found.values()].filter((c) => !market.has(c.id)).map((c) => c.id);
  const symbols = await getSymbols(unnamed.map((id) => COIN_PREFIX + id));
  for (const [mint, { contract, id }] of found) {
    const { balance, decimals } = byMint.get(mint)!;
    const twin = holdings.find((h) => h.contract === contract);
    // Two tokens can stand for one coin, and a wallet has each coin once.
    if (twin && twin.decimals === decimals) {
      twin.balance = (BigInt(twin.balance) + balance).toString();
    }
    if (twin) continue;
    const coin = KNOWN_TOKENS.find((t) => t.contract === contract) ?? market.get(id);
    const symbol = coin?.symbol ?? symbols.get(COIN_PREFIX + id) ?? "";
    const name = coin?.name ?? nameFromId(id);
    holdings.push({ contract, symbol, name, decimals, balance: balance.toString() });
  }
  return holdings;
}

/** What a wallet outside Ethereum holds. Throws when its network can't be reached. */
export const readCoinWallet = (address: string, place: Place): Promise<Holding[]> =>
  place === BITCOIN ? readBitcoin(address) : readSolana(address);
