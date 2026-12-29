import { readDetails } from "@/lib/coin-details";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import { owedCoin, splitKey } from "@/lib/networks";
import { prisma } from "@/lib/prisma";

export type SignId =
  | "cannot-sell"
  | "scam"
  | "copy"
  | "can-take"
  | "stuck"
  | "sell-fee"
  | "buy-fee"
  | "sell-part"
  | "can-stop"
  | "can-block"
  | "can-raise-fee"
  | "can-make-more"
  | "hidden-code"
  | "hidden-owner";

export interface Sign {
  id: SignId;
  /** The share a fee takes, from 0 to 100. */
  percent?: number;
}

export interface Safety {
  level: "danger" | "caution" | "clear";
  signs: Sign[];
  network: string;
}

/** What the safety service calls the networks it is asked about, by CoinGecko's name for them. */
const CHAINS: Record<string, string> = {
  Ethereum: "1",
  Solana: "solana",
  "Binance Smart Chain": "56",
  Base: "8453",
  "Arbitrum One": "42161",
  "Optimistic Ethereum": "10",
  "Polygon Pos": "137",
  Avalanche: "43114",
};
const NETWORK_NAMES: Record<string, string> = {
  "1": "Ethereum",
  solana: "Solana",
  "56": "BNB Chain",
  "8453": "Base",
  "42161": "Arbitrum",
  "10": "Optimism",
  "137": "Polygon",
  "43114": "Avalanche",
};

/**
 * What takes people's money. The others only ask for care: that makers could change balances is
 * also true of coins like USDT, and says nothing about whether they ever will.
 */
const DANGERS = new Set<SignId>(["cannot-sell", "scam", "copy", "stuck"]);
const HIGH_FEE = 10;
const LOSING_FEE = 50;
const FRESH_MS = 24 * 60 * 60 * 1000;
/** How many coins of a list are asked about in one go. The rest have their turn the next time. */
const MAX_NEW = 12;
const AT_ONCE = 4;
const NOBODY = /^(0x0{40}|0x0{36}dead)?$/i;

type Flags = Record<string, unknown>;
const isSet = (value: unknown) => value === "1" || value === 1;
const percentOf = (value: unknown) =>
  typeof value === "string" && value !== "" ? Math.round(Number(value) * 1000) / 10 || 0 : 0;

/** Whether people can sell a coin, as far as a second test could tell. */
export type Sale = "works" | "fails" | "unknown";

/** Of the holders it looked at, enough to say something about all of them. */
const MIN_HOLDERS = 20;
/** Some always fail, for reasons of their own. */
const FEW = 0.05;
const MANY = 0.2;

/**
 * What the second test found: it buys and sells the coin on a copy of the network, and tries the
 * same for people who have it.
 */
export function readSale(answer: {
  simulationSuccess?: boolean;
  honeypotResult?: { isHoneypot?: boolean } | null;
  simulationResult?: { sellTax?: number } | null;
  holderAnalysis?: { holders?: string; failed?: string } | null;
}): Sale {
  const holders = Number(answer.holderAnalysis?.holders ?? 0);
  const failing =
    holders >= MIN_HOLDERS ? Number(answer.holderAnalysis?.failed ?? 0) / holders : null;
  if (answer.honeypotResult?.isHoneypot) return "fails";
  if ((answer.simulationResult?.sellTax ?? 0) >= LOSING_FEE) return "fails";
  if (failing !== null && failing > MANY) return "fails";
  if (answer.simulationSuccess && answer.honeypotResult?.isHoneypot === false) return "works";
  return failing !== null && failing <= FEW ? "works" : "unknown";
}

/**
 * Signs in a contract on Ethereum or a network that works like it. The first service sometimes
 * says of a good coin that it can't be sold, so that only counts when the second test didn't
 * manage to sell it either.
 */
export function ethereumSigns(token: Flags, sale: Sale = "unknown"): Sign[] {
  const signs: Sign[] = [];
  const add = (id: SignId, isFound: boolean) => isFound && signs.push({ id });
  const isTrusted = isSet(token.trust_list);
  const sellFee = percentOf(token.sell_tax);
  const buyFee = percentOf(token.buy_tax);
  const fake = token.fake_token as { value?: unknown } | undefined;

  add("cannot-sell", (isSet(token.is_honeypot) && sale !== "works") || sellFee >= LOSING_FEE);
  add("scam", isSet(token.is_airdrop_scam));
  add("copy", isSet(fake?.value));
  if (sellFee >= HIGH_FEE) signs.push({ id: "sell-fee", percent: sellFee });
  if (buyFee >= HIGH_FEE) signs.push({ id: "buy-fee", percent: buyFee });
  // Makers of well-known coins, such as USDC, can do these things too, and say so openly.
  if (isTrusted) return signs;

  add("sell-part", isSet(token.cannot_sell_all));
  add("hidden-code", token.is_open_source === "0");
  add("hidden-owner", isSet(token.hidden_owner) || isSet(token.can_take_back_ownership));
  // What only an owner can do means nothing once nobody is.
  const hasOwner =
    !NOBODY.test(String(token.owner_address ?? "")) ||
    isSet(token.hidden_owner) ||
    isSet(token.can_take_back_ownership);
  if (hasOwner) {
    add("can-take", isSet(token.owner_change_balance));
    add("can-stop", isSet(token.transfer_pausable));
    add("can-block", isSet(token.is_blacklisted));
    add("can-raise-fee", isSet(token.slippage_modifiable));
    add("can-make-more", isSet(token.is_mintable));
  }
  return signs;
}

/** Signs in a token on Solana, where every token runs on the same code with switches. */
export function solanaSigns(token: Flags): Sign[] {
  const signs: Sign[] = [];
  const add = (id: SignId, isFound: boolean) => isFound && signs.push({ id });
  const isOn = (name: string) => isSet((token[name] as { status?: unknown } | undefined)?.status);
  add("stuck", isSet(token.non_transferable));
  if (isSet(token.trusted_token)) return signs;
  add("can-take", isOn("balance_mutable_authority"));
  add("can-block", isOn("freezable"));
  add("can-raise-fee", isOn("transfer_fee_upgradable"));
  add("can-make-more", isOn("mintable"));
  return signs;
}

export const levelOf = (signs: Sign[]): Safety["level"] =>
  signs.some((s) => DANGERS.has(s.id)) ? "danger" : signs.length > 0 ? "caution" : "clear";

/** The networks the second test knows. */
const SALE_CHAINS = new Set(["1", "56", "8453"]);

/** Asks for a second test, about the coin only. */
async function testSale(chain: string, address: string): Promise<Sale> {
  if (!SALE_CHAINS.has(chain)) return "unknown";
  const base = process.env.SALE_TEST_API_URL || "https://api.honeypot.is/v2";
  const query = new URLSearchParams({ address, chainID: chain });
  const res = await fetch(`${base}/IsHoneypot?${query}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  // It doesn't know the coin, or found nowhere to trade it.
  if (res.status === 404) return "unknown";
  if (!res.ok) throw new Error(`Sale test answered HTTP ${res.status}`);
  return readSale(await res.json());
}

/** Asks about the coin only. Null when the service doesn't know it. */
async function ask(chain: string, address: string): Promise<Safety | null> {
  const base = process.env.SAFETY_API_URL || "https://api.gopluslabs.io/api/v1";
  const path = chain === "solana" ? "solana/token_security" : `token_security/${chain}`;
  const res = await fetch(`${base}/${path}?contract_addresses=${encodeURIComponent(address)}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Safety service answered HTTP ${res.status}`);
  const { code, result } = (await res.json()) as { code: number; result?: Record<string, Flags> };
  // It answers 200 when it was asked too often as well.
  if (code !== 1) throw new Error(`Safety service answered code ${code}`);
  const token = Object.values(result ?? {})[0];
  if (!token || Object.keys(token).length === 0) return null;
  // Before it has read a contract it only knows its name, which is no reason to call it safe.
  if (chain !== "solana" && token.is_open_source === undefined) return null;
  if (chain === "solana") {
    const signs = solanaSigns(token);
    return { level: levelOf(signs), signs, network: NETWORK_NAMES[chain] };
  }
  const sale = isSet(token.is_honeypot) ? await testSale(chain, address) : "unknown";
  const signs = ethereumSigns(token, sale);
  return { level: levelOf(signs), signs, network: NETWORK_NAMES[chain] };
}

/** Where to look a coin up. Null for a coin without a contract, such as BTC. */
async function placeOf(coin: { id: string | null; contract: string }) {
  const place = splitKey(coin.contract);
  if (place) return { chain: String(place.network.id), address: place.address };
  const details = coin.id ? await readDetails(coin.id) : null;
  if (coin.id && !details) return undefined;
  const contract = details?.contracts.find((c) => CHAINS[c.network]);
  return contract ? { chain: CHAINS[contract.network], address: contract.address } : null;
}

export type SafetyAnswer =
  | { state: "checked"; safety: Safety }
  /** It can't be read just now. */
  | { state: "later" }
  /** The coin has no contract that could be looked at, or nobody looked at it yet. */
  | { state: "none" | "unknown" };

/** Where an answer is kept. The number goes up when the same answer would be read differently. */
const keyOf = (chain: string | number, address: string) => `safety:2:${chain}:${address}`;

/** Warning signs of a coin, asked at most once a day for everyone together. */
export async function readSafety(coin: {
  id: string | null;
  contract: string;
}): Promise<SafetyAnswer> {
  const place = await placeOf(coin);
  if (place === undefined) return { state: "later" };
  if (place === null) return { state: "none" };
  const key = keyOf(place.chain, place.address);
  const row = await prisma.marketData.findUnique({ where: { key } });
  const stored = (row?.data ?? null) as unknown as SafetyAnswer | null;
  if (stored && row?.fetchedAt && row.fetchedAt.getTime() > Date.now() - FRESH_MS) return stored;
  if (!(await claim(key))) return stored ?? { state: "later" };
  try {
    const safety = await ask(place.chain, place.address);
    const answer: SafetyAnswer = safety ? { state: "checked", safety } : { state: "unknown" };
    await save(key, answer);
    return answer;
  } catch (err) {
    logError("[market] Safety check failed:", err);
    return stored ?? { state: "later" };
  }
}

/**
 * Which of these coins show signs of a scam. Only those with a contract in their key are looked
 * at: the others are coins with a network of their own.
 */
export async function findDangers(contracts: string[]): Promise<string[]> {
  const keys = new Map<string, string>();
  for (const contract of contracts) {
    const place = owedCoin(contract) ? null : splitKey(contract);
    if (place) keys.set(contract, keyOf(place.network.id, place.address));
  }
  const rows = await prisma.marketData.findMany({ where: { key: { in: [...keys.values()] } } });
  const stored = new Map(rows.map((row) => [row.key, row]));
  const isFresh = (key: string) =>
    (stored.get(key)?.fetchedAt?.getTime() ?? 0) > Date.now() - FRESH_MS;

  const answers = new Map<string, SafetyAnswer | null>(
    [...keys].map(([contract, key]) => [
      contract,
      (stored.get(key)?.data ?? null) as unknown as SafetyAnswer | null,
    ])
  );
  const due = [...keys].filter(([, key]) => !isFresh(key)).slice(0, MAX_NEW);
  for (let i = 0; i < due.length; i += AT_ONCE) {
    await Promise.all(
      due.slice(i, i + AT_ONCE).map(async ([contract]) => {
        answers.set(contract, await readSafety({ id: null, contract }));
      })
    );
  }
  return [...answers].flatMap(([contract, answer]) =>
    answer?.state === "checked" && answer.safety.level === "danger" ? [contract] : []
  );
}
