import { famousOwner } from "@/lib/famous-list";
import { GUIDES } from "@/lib/guides";
import { marketCoins } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP_DAYS = 400;
export const VISIT_RANGES = [7, 30, 90];

/** Pages that are counted under their own address. The owner's own aren't here. */
const PAGES = new Set([
  "/",
  "/alerts",
  "/dashboard",
  "/guides",
  "/help",
  "/market",
  "/market/big-moves",
  "/market/compare",
  "/market/famous-wallets",
  "/market/today",
  "/portfolio",
  "/portfolio/compare",
  "/portfolio/fees",
  "/portfolio/history",
  "/portfolio/losses",
  "/portfolio/nfts",
  "/portfolio/notes",
  "/portfolio/plan",
  "/portfolio/sell",
  "/portfolio/targets",
  "/portfolio/taxes",
  "/portfolio/year",
  "/privacy",
  "/settings",
  "/wallets",
  ...GUIDES.map((id) => `/guides/${id}`),
]);

/** Programs that look around by themselves, as far as they say so. */
const PROGRAM = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;
export const isProgram = (userAgent: string | null) => !userAgent || PROGRAM.test(userAgent);

/**
 * What a page is counted as, or null when it isn't. A coin on the market has a page of its own for
 * everyone. Which coin someone has in their portfolio is left out, and so is anything else that
 * could say something about them.
 */
export async function countedPage(path: unknown): Promise<string | null> {
  if (typeof path !== "string" || path.length > 200) return null;
  if (PAGES.has(path)) return path;
  if (/^\/portfolio\/[^/]+$/.test(path)) return "/portfolio/a-coin";
  const famous = path.match(/^\/market\/famous-wallets\/([a-z0-9-]+)$/);
  if (famous) return famousOwner(famous[1]) ? path : null;
  const coin = path.match(/^\/market\/([^/]+)$/);
  if (!coin) return null;
  let id: string;
  try {
    id = decodeURIComponent(coin[1]);
  } catch {
    return null;
  }
  const isListed = (await marketCoins()).some((c) => c.id === id && c.isTop);
  return isListed ? `/market/${id}` : "/market/another-coin";
}

const today = () => new Date(new Date().toISOString().slice(0, 10));

/** One more for a page today. `isVisit` when someone came to it from somewhere else. */
export async function countPage(page: string, isVisit: boolean) {
  const day = today();
  const visits = isVisit ? 1 : 0;
  await prisma.pageCount.upsert({
    where: { day_page: { day, page } },
    create: { day, page, views: 1, visits },
    update: { views: { increment: 1 }, visits: { increment: visits } },
  });
}

export interface VisitReport {
  /** Every day, also those without anyone, the oldest first. */
  days: Array<{ day: string; views: number; visits: number }>;
  /** The most opened first. */
  pages: Array<{ page: string; views: number; visits: number }>;
}

export async function readVisits(count: number): Promise<VisitReport> {
  const last = today().getTime();
  const first = last - (count - 1) * DAY_MS;
  const rows = await prisma.pageCount.findMany({ where: { day: { gte: new Date(first) } } });
  const addUp = (own: typeof rows) => ({
    views: own.reduce((sum, r) => sum + r.views, 0),
    visits: own.reduce((sum, r) => sum + r.visits, 0),
  });
  const byDay = Map.groupBy(rows, (r) => r.day.toISOString().slice(0, 10));
  return {
    days: Array.from({ length: count }, (_, i) => {
      const day = new Date(first + i * DAY_MS).toISOString().slice(0, 10);
      return { day, ...addUp(byDay.get(day) ?? []) };
    }),
    pages: [...Map.groupBy(rows, (r) => r.page)]
      .map(([page, own]) => ({ page, ...addUp(own) }))
      .sort((a, b) => b.views - a.views || a.page.localeCompare(b.page)),
  };
}

export const deleteOldVisits = () =>
  prisma.pageCount.deleteMany({
    where: { day: { lt: new Date(today().getTime() - KEEP_DAYS * DAY_MS) } },
  });
