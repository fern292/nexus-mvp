import { amount, claim, getJson, number, save } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";

/** What hardly changes about a coin: what it is, where it lives and how far it has been. */
export interface CoinDetails {
  /** In paragraphs, as plain text. */
  about: string[];
  categories: string[];
  links: Array<{ label: string; url: string }>;
  contracts: Array<{ network: string; address: string }>;
  high: { price: number; at: string } | null;
  low: { price: number; at: string } | null;
  dilutedValue: number | null;
  /** Null when unknown, and "none" when there is no limit. */
  maxSupply: number | "none" | null;
}

const FRESH_MS = 24 * 60 * 60 * 1000;
const MAX_ABOUT = 3_000;
const MAX_CONTRACTS = 5;
/** The networks most people use, shown first. */
const MAIN_NETWORKS = [
  "ethereum",
  "solana",
  "binance-smart-chain",
  "base",
  "arbitrum-one",
  "optimistic-ethereum",
  "polygon-pos",
  "avalanche",
];
const place = (id: string) => MAIN_NETWORKS.indexOf(id) + 1 || 99;

interface Answer {
  description?: { en?: string };
  categories?: Array<string | null>;
  platforms?: Record<string, string | null>;
  links?: {
    homepage?: string[];
    whitepaper?: string | null;
    blockchain_site?: string[];
    twitter_screen_name?: string | null;
    telegram_channel_identifier?: string | null;
    subreddit_url?: string | null;
    repos_url?: { github?: string[] };
  };
  market_data?: {
    ath?: Record<string, number>;
    ath_date?: Record<string, string>;
    atl?: Record<string, number>;
    atl_date?: Record<string, string>;
    fully_diluted_valuation?: Record<string, number>;
    max_supply?: number | null;
    max_supply_infinite?: boolean;
  };
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

/** The service writes descriptions with links in them. Only the words are kept. */
export function toParagraphs(html: string): string[] {
  const text = html
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity]);
  const paragraphs = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  let left = MAX_ABOUT;
  return paragraphs.filter((p) => (left -= p.length) > 0 || p === paragraphs[0]);
}

/** Only ordinary web addresses. Anything else could be a script. */
function webAddress(value: string | null | undefined): string | null {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

const networkName = (id: string) =>
  id.replace(/(^|-)([a-z])/g, (_, dash, letter) => (dash ? " " : "") + letter.toUpperCase());

function toDetails(answer: Answer): CoinDetails {
  const { links = {}, market_data: numbers = {} } = answer;
  const at = (price: unknown, date: string | undefined) => {
    const value = amount(price);
    return value && date ? { price: value, at: date } : null;
  };
  const handle = (value: string | null | undefined) => (value ? encodeURIComponent(value) : null);
  const x = handle(links.twitter_screen_name);
  const telegram = handle(links.telegram_channel_identifier);
  const found: Array<[string, string | null | undefined]> = [
    ["Website", links.homepage?.[0]],
    ["White paper", links.whitepaper],
    ["Explorer", links.blockchain_site?.find(Boolean)],
    ["Source code", links.repos_url?.github?.[0]],
    ["X", x && `https://x.com/${x}`],
    ["Reddit", links.subreddit_url],
    ["Telegram", telegram && `https://t.me/${telegram}`],
  ];
  return {
    about: toParagraphs(answer.description?.en ?? ""),
    categories: (answer.categories ?? []).filter((c): c is string => Boolean(c)).slice(0, 12),
    links: found.flatMap(([label, value]) => {
      const url = webAddress(value);
      return url ? [{ label, url }] : [];
    }),
    contracts: Object.entries(answer.platforms ?? {})
      .sort(([a], [b]) => place(a) - place(b))
      .flatMap(([id, address]) =>
        id && address ? [{ network: networkName(id), address: address.slice(0, 200) }] : []
      )
      .slice(0, MAX_CONTRACTS),
    high: at(numbers.ath?.usd, numbers.ath_date?.usd),
    low: at(numbers.atl?.usd, numbers.atl_date?.usd),
    dilutedValue: amount(numbers.fully_diluted_valuation?.usd),
    maxSupply: numbers.max_supply_infinite ? "none" : number(numbers.max_supply) || null,
  };
}

/** A coin's details if anyone asked for them before. */
export async function storedDetails(id: string): Promise<CoinDetails | null> {
  const row = await prisma.marketData.findUnique({ where: { key: `coin:${id}` } });
  return (row?.data ?? null) as unknown as CoinDetails | null;
}

/**
 * A coin's details, fetched at most once a day for everyone together. Null when the service
 * doesn't answer and nobody asked before.
 */
export async function readDetails(id: string): Promise<CoinDetails | null> {
  const key = `coin:${id}`;
  const row = await prisma.marketData.findUnique({ where: { key } });
  const stored = (row?.data ?? null) as unknown as CoinDetails | null;
  if (stored && row?.fetchedAt && row.fetchedAt.getTime() > Date.now() - FRESH_MS) return stored;
  if (!(await claim(key))) return stored;
  try {
    const details = toDetails(
      await getJson<Answer>(
        `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&community_data=false&developer_data=false`,
        { isPatient: !stored }
      )
    );
    await save(key, details);
    return details;
  } catch (err) {
    logError("[market] Details failed:", err);
    return stored;
  }
}
