import { ApiError } from "@/lib/api";
import { KEPT_CATEGORIES } from "@/lib/market-categories";
import { claim, getJson, save } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";

/** Coins rarely change category, and the service only answers a few times a minute. */
const FRESH_MS = 24 * 60 * 60 * 1000;
const keyOf = (id: string) => `category:${id}`;

/** The 250 largest of a category, which leaves out next to nothing of the top thousand. */
async function fetchCategory(id: string, isPatient: boolean): Promise<string[]> {
  const coins = await getJson<Array<{ id: string }>>(
    `/coins/markets?vs_currency=usd&category=${id}&order=market_cap_desc&per_page=250&page=1`,
    { isPatient }
  );
  const ids = coins.map((c) => c.id);
  if (ids.length === 0) throw new Error(`No coins in ${id}`);
  await save(keyOf(id), ids);
  return ids;
}

async function readStored(id: string) {
  const row = await prisma.marketData.findUnique({ where: { key: keyOf(id) } });
  if (!row?.data || !row.fetchedAt) return null;
  return {
    ids: row.data as unknown as string[],
    isFresh: row.fetchedAt.getTime() > Date.now() - FRESH_MS,
  };
}

/** Its coins as last fetched, without asking anyone. Null when nobody did yet. */
export const storedCategory = async (id: string): Promise<string[] | null> =>
  (await readStored(id))?.ids ?? null;

/** The ids of a category's coins, at most a day old while the service answers. */
export async function readCategory(id: string): Promise<string[]> {
  if (!KEPT_CATEGORIES.includes(id)) throw new ApiError(404, "There is no such category");
  const stored = await readStored(id);
  if (stored?.isFresh) return stored.ids;
  if (await claim(keyOf(id))) {
    try {
      return await fetchCategory(id, !stored);
    } catch (err) {
      logError("[market] Category failed:", err);
    }
  } else if (!stored) {
    // Someone else is fetching it for the first time.
    for (let i = 0; i < 140; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const found = await readStored(id);
      if (found) return found.ids;
    }
  }
  if (stored) return stored.ids;
  throw new ApiError(502, "That category can't be read just now. Try again in a minute.");
}

/**
 * Refresh one category that is missing or old, so that visitors seldom have to wait for it. Says
 * whether there was one.
 */
export async function refreshOneCategory(): Promise<boolean> {
  const rows = await prisma.marketData.findMany({
    where: { key: { in: KEPT_CATEGORIES.map(keyOf) }, fetchedAt: { not: null } },
    select: { key: true, fetchedAt: true },
  });
  const ages = new Map(rows.map((r) => [r.key, r.fetchedAt!.getTime()]));
  const age = (id: string) => ages.get(keyOf(id)) ?? 0;
  // A little early, or it would grow old between two runs.
  const old = KEPT_CATEGORIES.filter((id) => age(id) < Date.now() - FRESH_MS * 0.8).sort(
    (a, b) => age(a) - age(b)
  )[0];
  if (!old || !(await claim(keyOf(old)))) return false;
  await fetchCategory(old, false);
  return true;
}
