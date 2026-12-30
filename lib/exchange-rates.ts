import { CURRENCIES, type Currency, DOLLARS } from "@/lib/currency";
import { logError } from "@/lib/log";
import { claim, getJson, save } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";

type Rates = Record<string, number>;

const KEY = "rates";
const FRESH_MS = 60 * 60 * 1000;
/** Rates can move a lot in a few days. Then dollars are better than a wrong amount. */
const TOO_OLD_MS = 3 * 24 * 60 * 60 * 1000;
/** One server doesn't ask the database again for every page. */
const MEMORY_MS = 60 * 1000;
let memory: { rates: Rates; fetchedAt: number; readAt: number } | undefined;

/** How much of each currency a dollar is. The service writes down what one Bitcoin costs in each. */
async function fetchRates(): Promise<Rates> {
  const { rates } = await getJson<{ rates: Record<string, { value: number; type: string }> }>(
    "/exchange_rates",
    // A page waits for this, though only the first one in an hour.
    { timeout: 4_000 }
  );
  const usd = rates.usd?.value;
  if (!(usd > 0)) throw new Error("The market service has no rate for dollars");
  const found = Object.entries(rates)
    .filter(([, { type, value }]) => type === "fiat" && value > 0)
    .map(([code, { value }]) => [code.toUpperCase(), value / usd]);
  return Object.fromEntries(found) as Rates;
}

async function readRates(): Promise<Rates | null> {
  if (memory && Date.now() - memory.readAt < MEMORY_MS) return memory.rates;
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  const stored = row?.data as unknown as Rates | null | undefined;
  const fetchedAt = row?.fetchedAt?.getTime() ?? 0;
  if ((!stored || Date.now() - fetchedAt > FRESH_MS) && (await claim(KEY))) {
    try {
      const rates = await fetchRates();
      await save(KEY, rates);
      memory = { rates, fetchedAt: Date.now(), readAt: Date.now() };
      return rates;
    } catch (err) {
      logError("[rates] Refresh failed:", err);
    }
  }
  if (!stored || Date.now() - fetchedAt > TOO_OLD_MS) return null;
  memory = { rates: stored, fetchedAt, readAt: Date.now() };
  return stored;
}

/** A currency with today's rate. Dollars when there is no rate to be had. */
export async function getCurrency(code: string): Promise<Currency> {
  if (code === DOLLARS.code) return DOLLARS;
  const rates = await readRates().catch((err: unknown) => {
    logError("[rates] Reading failed:", err);
    return null;
  });
  const perUsd = rates?.[code];
  return perUsd ? { code, perUsd } : DOLLARS;
}

/** The same, but null when there is no rate, for what would go wrong with dollars instead. */
export async function findCurrency(code: string | null): Promise<Currency | null> {
  if (code === null) return DOLLARS;
  const found = await getCurrency(code);
  return found.code === code ? found : null;
}

/** How much of each currency on the list a dollar is, as far as there are rates. */
export async function listRates(): Promise<Record<string, number>> {
  const rates = await readRates().catch((err: unknown) => {
    logError("[rates] Reading failed:", err);
    return null;
  });
  const known = CURRENCIES.flatMap((code) => (rates?.[code] ? [[code, rates[code]] as const] : []));
  return { ...Object.fromEntries(known), [DOLLARS.code]: DOLLARS.perUsd };
}

/** For tests, where another server would start with nothing in mind. */
export const forgetRates = () => {
  memory = undefined;
};
