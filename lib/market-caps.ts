import { logError } from "@/lib/log";
import { amount, fetchQuotes, normalAddress, readAddresses, save } from "@/lib/market-data";
import { splitKey } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { COIN_PREFIX } from "@/lib/tokens";

const KEY = "caps";
const FRESH_MS = 24 * 60 * 60 * 1000;
const MAX_ASKED = 100;

type Caps = Record<string, { cap: number | null; at: number }>;

/**
 * What all of each coin is worth together, by its contract. The list of the largest coins leaves
 * out some that are large, such as wrapped ones, so not being on it says nothing about size.
 * A coin the service doesn't know, or has no value for, is null. Null for all when it can't be read.
 */
export async function readCaps(contracts: string[]): Promise<Map<string, number | null> | null> {
  if (contracts.length === 0) return new Map();
  try {
    const { ethereum, other } = await readAddresses();
    const idOf = (contract: string) => {
      if (contract.startsWith(COIN_PREFIX)) return contract.slice(COIN_PREFIX.length);
      const address = normalAddress(splitKey(contract)?.address ?? contract);
      return ethereum[address] ?? other[address] ?? null;
    };
    const ids = new Map(contracts.map((c) => [c, idOf(c)] as const));

    const row = await prisma.marketData.findUnique({ where: { key: KEY } });
    const kept = (row?.data ?? {}) as unknown as Caps;
    const isFresh = (id: string) => Date.now() - (kept[id]?.at ?? 0) < FRESH_MS;
    const wanted = [...new Set([...ids.values()].filter((id) => id !== null))];
    const due = wanted.filter((id) => !isFresh(id)).slice(0, MAX_ASKED);
    if (due.length > 0) {
      const quotes = new Map((await fetchQuotes(due)).map((q) => [q.id, q] as const));
      const at = Date.now();
      for (const id of due) kept[id] = { cap: amount(quotes.get(id)?.market_cap), at };
      // What nobody asked for lately goes.
      const current = Object.entries(kept).filter(([, { at: when }]) => at - when < FRESH_MS);
      await save(KEY, Object.fromEntries(current));
    }
    return new Map([...ids].map(([c, id]) => [c, (id && kept[id]?.cap) || null]));
  } catch (err) {
    logError("[market] Market values failed:", err);
    return null;
  }
}
