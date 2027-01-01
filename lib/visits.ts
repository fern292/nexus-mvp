import { ABOUT } from "@/lib/values";
import { AS_LARGE_AS } from "@/lib/as-large-as";
import { CONVERTER } from "@/lib/convert";
import { CRASHES } from "@/lib/crash-list";
import { famousOwner } from "@/lib/famous-list";
import { GUIDES } from "@/lib/guides";
import { BUYING_REGULARLY } from "@/lib/buying-regularly";
import { HAD_BOUGHT } from "@/lib/had-bought";
import { LOAN, LOAN_WATCH } from "@/lib/loan";
import { marketCoins } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { TIMING } from "@/lib/buy-timing";
import { CHECKUP } from "@/lib/checkup-notes";
import { INFLATION } from "@/lib/inflation";
import { FIXING } from "@/lib/gaps";
import { ACCOUNTANT } from "@/lib/accountant-page";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { SET_ASIDE } from "@/lib/set-aside";
import { SPENT } from "@/lib/spent";
import { WHERE_KEPT } from "@/lib/where-kept";
import { SELL_PLAN } from "@/lib/sell-plan";
import { TOOLS } from "@/lib/tools";
import { WORD_LIST } from "@/lib/word-list";
import { HOW_BUMPY } from "@/lib/bumps";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { TRANSACTION } from "@/lib/transaction";
import { WHICH_WALLET } from "@/lib/which-wallet";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { WRONG_ADDRESS } from "@/lib/wrong-address";
import { SCAMMED } from "@/lib/scammed";
import { CHANGE_NETWORK } from "@/lib/change-network";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { ATM } from "@/lib/atm";
import { UNSTAKE } from "@/lib/unstake";
import { LOST_DEVICE } from "@/lib/lost-device";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { INHERITED } from "@/lib/inherited";
import { TOO_GOOD } from "@/lib/too-good";
import { SEND_ABROAD } from "@/lib/send-abroad";
import { MET_ONLINE } from "@/lib/met-online";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { MOVING } from "@/lib/moving";
import { CHARITY } from "@/lib/charity";
import { CRYPTO_CARD } from "@/lib/crypto-card";
import { DIVORCE } from "@/lib/divorce";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import { RETIREMENT } from "@/lib/retirement";
import { INSURED } from "@/lib/insured";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { REAL_MESSAGE } from "@/lib/real-message";
import { TAX_LETTER } from "@/lib/tax-letter";
import { BANKRUPT } from "@/lib/exchange-bankrupt";
import { GIVE_FAMILY } from "@/lib/give-family";
import { TAKE_CRYPTO } from "@/lib/take-crypto";
import { TRUST_EXCHANGE } from "@/lib/trust-exchange";
import { FAMILY_SCAM } from "@/lib/family-scam";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { ORDER_TYPES } from "@/lib/order-types";
import { BUY_WITH_CRYPTO } from "@/lib/buy-with-crypto";
import { SELL_ALL } from "@/lib/sell-all";
import { STILL_ALIVE } from "@/lib/still-alive";
import { WALLET_ASKS } from "@/lib/wallet-asks";
import { FREE_COIN } from "@/lib/free-coin";
import { BACKUP_TEST } from "@/lib/backup-test";
import { GET_PAID } from "@/lib/get-paid";
import { HOW_MUCH } from "@/lib/how-much";
import { CHILDREN } from "@/lib/children";
import { HALVING } from "@/lib/halving";
import { MONTHS } from "@/lib/months";
import { CALENDAR } from "@/lib/calendar";
import { LEARN } from "@/lib/lessons";
import { QUIZ } from "@/lib/quiz";
import { NEVER_SOLD } from "@/lib/never-sold";
import { TOGETHER } from "@/lib/together";
import { EARNED } from "@/lib/earned";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { PRACTICE } from "@/lib/practice";
import { SAFETY } from "@/lib/safety-steps";
import { STAKING } from "@/lib/staking";
import { BITCOIN_SHARE } from "@/lib/bitcoin-share";
import { LIVE_OFF } from "@/lib/live-off";
import { NEW_NAMES } from "@/lib/new-names";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { FUNDS_PAGE } from "@/lib/funds";
import { MINING } from "@/lib/mining";
import { ON_THIS_DAY } from "@/lib/on-this-day";
import { BUY_MORE } from "@/lib/buy-more";
import { MOOD } from "@/lib/mood";
import { NETWORK_FEES } from "@/lib/fee-list";
import { RECORDS } from "@/lib/record-list";
import { COINS_TO_COME } from "@/lib/supply-list";
import { STABLECOINS } from "@/lib/stable-list";
import { PRICE_BOX } from "@/lib/price-box";
import { PROFIT } from "@/lib/profit";
import { pageOf, SOURCES } from "@/lib/visit-sources";

const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP_DAYS = 400;
export const VISIT_RANGES = [7, 30, 90];

/** Pages that are counted under their own address. The owner's own aren't here. */
const PAGES = new Set([
  "/",
  "/alerts",
  "/guides",
  LEARN,
  QUIZ,
  WORD_LIST,
  "/help",
  "/market",
  "/market/big-moves",
  "/market/compare",
  CONVERTER,
  "/market/famous-wallets",
  "/market/today",
  HAD_BOUGHT,
  BUYING_REGULARLY,
  PROFIT,
  AS_LARGE_AS,
  PRICE_BOX,
  NETWORK_FEES,
  STABLECOINS,
  RECORDS,
  COINS_TO_COME,
  MOOD,
  BITCOIN_SHARE,
  NEW_NAMES,
  EXCHANGE_FEES,
  CHECK_WEBSITE,
  TRANSACTION,
  WHICH_WALLET,
  MOVE_OFF,
  WRONG_ADDRESS,
  SCAMMED,
  SELL_ALL,
  STILL_ALIVE,
  WALLET_ASKS,
  FREE_COIN,
  BACKUP_TEST,
  CHANGE_NETWORK,
  COIN_DROPPED,
  ATM,
  UNSTAKE,
  LOST_DEVICE,
  STUCK_PAYMENT,
  INHERITED,
  TOO_GOOD,
  SEND_ABROAD,
  MET_ONLINE,
  ACCOUNT_LOCKED,
  MOVING,
  CHARITY,
  CRYPTO_CARD,
  DIVORCE,
  PAID_IN_CRYPTO,
  RETIREMENT,
  INSURED,
  SECURE_ACCOUNTS,
  REAL_MESSAGE,
  TAX_LETTER,
  BANKRUPT,
  GIVE_FAMILY,
  TAKE_CRYPTO,
  TRUST_EXCHANGE,
  FAMILY_SCAM,
  BORROWED_TRADING,
  ORDER_TYPES,
  BUY_WITH_CRYPTO,
  GET_PAID,
  HOW_MUCH,
  FUNDS_PAGE,
  MINING,
  ON_THIS_DAY,
  HALVING,
  MONTHS,
  STAKING,
  LOAN,
  LIVE_OFF,
  HOW_BUMPY,
  CHECK_ADDRESS,
  SCAM_CHECK,
  SAFETY,
  PRACTICE,
  CALENDAR,
  "/portfolio",
  CHECKUP,
  CRASHES,
  TIMING,
  SELL_PLAN,
  LOAN_WATCH,
  INFLATION,
  SPENT,
  BUY_MORE,
  CHILDREN,
  NEVER_SOLD,
  EARNED,
  TOGETHER,
  FIXING,
  SET_ASIDE,
  ACCOUNTANT,
  WHERE_KEPT,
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
  ABOUT,
  "/settings",
  "/shared",
  TOOLS,
  "/wallets",
  ALL_PERMISSIONS,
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
  // Which coin and currency would make for hundreds of lines.
  const page = pageOf(path);
  if (PAGES.has(page)) return page;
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

/**
 * One more for a page today. `isVisit` when someone came to it from somewhere else, and then `source`
 * says where. The two are kept apart, so it isn't known which site led to which page.
 */
export async function countPage(page: string, isVisit: boolean, source?: unknown) {
  const day = today();
  const visits = isVisit ? 1 : 0;
  await prisma.pageCount.upsert({
    where: { day_page: { day, page } },
    create: { day, page, views: 1, visits },
    update: { views: { increment: 1 }, visits: { increment: visits } },
  });
  if (!isVisit || typeof source !== "string" || !SOURCES.has(source)) return;
  await prisma.sourceCount.upsert({
    where: { day_source: { day, source } },
    create: { day, source, visits: 1 },
    update: { visits: { increment: 1 } },
  });
}

export interface VisitReport {
  /** Every day, also those without anyone, the oldest first. */
  days: Array<{ day: string; views: number; visits: number }>;
  /** The most opened first. */
  pages: Array<{ page: string; views: number; visits: number }>;
  /** The one that brought the most visits first. */
  sources: Array<{ source: string; visits: number }>;
}

export async function readVisits(count: number): Promise<VisitReport> {
  const last = today().getTime();
  const first = last - (count - 1) * DAY_MS;
  const where = { day: { gte: new Date(first) } };
  const [rows, sources] = await Promise.all([
    prisma.pageCount.findMany({ where }),
    prisma.sourceCount.groupBy({ by: ["source"], where, _sum: { visits: true } }),
  ]);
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
    sources: sources
      .map(({ source, _sum }) => ({ source, visits: _sum.visits ?? 0 }))
      .sort((a, b) => b.visits - a.visits || a.source.localeCompare(b.source)),
  };
}

export async function deleteOldVisits() {
  const where = { day: { lt: new Date(today().getTime() - KEEP_DAYS * DAY_MS) } };
  await prisma.pageCount.deleteMany({ where });
  await prisma.sourceCount.deleteMany({ where });
}
