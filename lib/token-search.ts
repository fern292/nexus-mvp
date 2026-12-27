import { isAddress } from "viem";
import { readToken } from "@/lib/chain";
import { DEMO_TOKENS } from "@/lib/demo";
import { marketCoins, type MarketCoin } from "@/lib/market-data";
import { COINS, ETH, KNOWN_TOKENS, type Token } from "@/lib/tokens";

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
const MAX_RESULTS = 8;

// Uniswap's own list: tokens people have checked, about 500 of them on Ethereum. No key needed.
const listUrl = () => process.env.TOKEN_LIST_URL || "https://tokens.uniswap.org";

type Logos = Map<string, string>;
let cached: { url: string; tokens: Token[]; logos: Logos; until: number } | undefined;

interface TokenList {
  tokens: Array<{
    chainId: number;
    address: string;
    symbol: string;
    name: string;
    decimals: number;
    logoURI?: string;
  }>;
}

/** Every token that can be found by name. The built-in ones stay when the list can't be read. */
async function listedTokens(): Promise<Token[]> {
  const url = listUrl();
  if (cached?.url === url && cached.until > Date.now()) return cached.tokens;

  const builtIn = [ETH, ...COINS, ...KNOWN_TOKENS];
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6_000) });
    if (!res.ok) throw new Error(`Token list answered HTTP ${res.status}`);
    const { tokens } = (await res.json()) as TokenList;
    const seen = new Set(builtIn.map((t) => t.contract));
    const extra = tokens
      .filter((t) => t.chainId === 1 && isAddress(t.address, { strict: false }))
      .map((t) => ({
        contract: t.address.toLowerCase(),
        symbol: String(t.symbol).slice(0, 40),
        name: String(t.name).slice(0, 40),
        decimals: Number(t.decimals),
      }))
      .filter((t) => !seen.has(t.contract) && Number.isInteger(t.decimals) && t.decimals >= 0);
    const logos: Logos = new Map();
    for (const { chainId, address, logoURI } of tokens) {
      // CoinGecko's "thumb" and "small" are too few pixels to look sharp.
      const logo = String(logoURI ?? "").replace(/\/(thumb|small)\//, "/large/");
      if (chainId === 1 && logo) logos.set(address.toLowerCase(), logo);
    }
    cached = { url, tokens: [...builtIn, ...extra], logos, until: Date.now() + DAY_MS };
  } catch (err) {
    console.error("[tokens] Reading the list failed:", err instanceof Error ? err.message : err);
    const { tokens, logos } =
      cached?.url === url ? cached : { tokens: builtIn, logos: new Map() as Logos };
    cached = { url, tokens, logos, until: Date.now() + RETRY_MS };
  }
  return cached.tokens;
}

/** Where the list says a token's logo is, by lower-case contract address. */
export async function listedLogo(contract: string): Promise<string | undefined> {
  await listedTokens();
  return cached?.logos.get(contract);
}

/** Best match first: the exact symbol, then how a symbol or name starts, then anything inside. */
export function rankTokens(tokens: Token[], query: string): Token[] {
  const q = query.toLowerCase();
  const rank = ({ symbol, name }: Token) => {
    const s = symbol.toLowerCase();
    const n = name.toLowerCase();
    if (s === q) return 0;
    if (n === q) return 1;
    if (s.startsWith(q)) return 2;
    if (n.startsWith(q) || n.includes(` ${q}`)) return 3;
    return s.includes(q) || n.includes(q) ? 4 : 5;
  };
  return tokens
    .map((token, i) => ({ token, i, rank: rank(token) }))
    .filter((t) => t.rank < 5)
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map((t) => t.token);
}

export interface FoundToken extends Token {
  /** On the list of checked tokens. Anyone can deploy a token under any name, so others aren't. */
  listed: boolean;
  /** For one that isn't: the well-known token whose symbol or name it also uses. */
  looksLike?: string;
}

/**
 * A coin of the market page. Its amounts are typed in by hand, so the decimals only say how finely
 * one can be written, and 18 is enough for all of them.
 */
const fromMarket = ({ contract, symbol, name }: MarketCoin): Token => ({
  contract,
  symbol,
  name,
  decimals: 18,
});

/**
 * One token by the key it is stored under: a contract address, "native" or a coin.
 * Null when there is none. Throws when Ethereum has to be asked and doesn't answer.
 */
export async function lookUpToken(key: string, isDemo: boolean): Promise<FoundToken | null> {
  const contract = key.trim().toLowerCase();
  const list = isDemo ? DEMO_TOKENS : await listedTokens();
  const token = list.find((t) => t.contract === contract);
  if (token) return { ...token, listed: true };
  const coin = (await marketCoins()).find((c) => c.contract.toLowerCase() === contract);
  if (isDemo || !isAddress(contract, { strict: false })) {
    return coin ? { ...fromMarket(coin), listed: true } : null;
  }

  const found = await readToken(contract);
  if (!found) return null;
  if (coin) return { ...found, listed: true };
  const same = (a: string, b: string) => a !== "" && a.toLowerCase() === b.toLowerCase();
  const twin = list.find((t) => same(found.symbol, t.symbol) || same(found.name, t.name));
  return { ...found, listed: false, ...(twin ? { looksLike: twin.name } : {}) };
}

/** Find tokens by symbol, name or contract address. Only an address finds an unlisted one. */
export async function searchTokens(query: string, isDemo: boolean): Promise<FoundToken[]> {
  const text = query.trim();
  if (/^0x/i.test(text)) {
    const token = await lookUpToken(text, isDemo);
    return token ? [token] : [];
  }
  const list = isDemo ? DEMO_TOKENS : await listedTokens();
  const known = new Set(list.map((t) => t.contract));
  // The largest coins of every network. In the demo they are added from the market page only.
  const others = isDemo ? [] : (await marketCoins()).filter((c) => c.isTop);
  const all = [...list, ...others.filter((c) => !known.has(c.contract)).map(fromMarket)];
  const found = text ? rankTokens(all, text) : all;
  return found.slice(0, MAX_RESULTS).map((token) => ({ ...token, listed: true }));
}
