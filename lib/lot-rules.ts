import { isLongTerm, type LotMethod, taxYearOf } from "@/lib/tax-report";

/**
 * What countries where the coins bought first go first do with a year's sales. Most look at how long
 * the coins were kept, and all begin with the same four sums, none of them below zero. In Spain
 * nothing is ever kept for long.
 */
export interface GainSplit {
  /** Of coins kept for a year or less. */
  shortGains: number;
  shortLosses: number;
  /** Of coins kept for longer. */
  longGains: number;
  longLosses: number;
}

export const NO_GAINS: GainSplit = { shortGains: 0, shortLosses: 0, longGains: 0, longLosses: 0 };

/** Coins that were bought together and sold together, or would be. */
interface SoldPart {
  gainUsd: number | null;
  isLong: boolean | null;
}

const cents = (amount: number) => Math.round(amount * 100) / 100;

/** The sums of several lines. Those that nobody knows the cost of are left out. */
export function splitByAge(parts: SoldPart[]): GainSplit {
  const sum = (isLong: boolean, sign: 1 | -1) =>
    cents(
      parts
        .filter((part) => part.isLong === isLong)
        .reduce((total, part) => total + Math.max(0, sign * (part.gainUsd ?? 0)), 0)
    );
  return {
    shortGains: sum(false, 1),
    shortLosses: sum(false, -1),
    longGains: sum(true, 1),
    longLosses: sum(true, -1),
  };
}

export const addSplits = (a: GainSplit, b: GainSplit): GainSplit => ({
  shortGains: a.shortGains + b.shortGains,
  shortLosses: a.shortLosses + b.shortLosses,
  longGains: a.longGains + b.longGains,
  longLosses: a.longLosses + b.longLosses,
});

/** The sums of the sales in the tax year a day is in. */
export const splitThisYear = (
  lots: Array<SoldPart & { soldOn: string }>,
  today: string,
  method: LotMethod
) => splitByAge(lots.filter((lot) => taxYearOf(lot.soldOn, method) === taxYearOf(today, method)));

/** What someone in Germany can gain in a year before any of it is taxed. It was less until 2023. */
export const germanLimit = (year: number) => (year >= 2024 ? 1000 : 600);

/**
 * Germany taxes private sales of coins kept for a year or less, § 23 EStG. Kept for longer, neither
 * a gain nor a loss counts. Below the limit nothing is taxed, and from it on all of it is.
 */
export function countGermany(split: GainSplit, year: number) {
  const net = cents(split.shortGains - split.shortLosses);
  const limit = germanLimit(year);
  return {
    net,
    free: cents(split.longGains - split.longLosses),
    limit,
    taxed: net >= limit ? net : 0,
  };
}

/**
 * Australia takes losses off first, and then half off what is left of the gains on coins kept for
 * at least 12 months. Losses go where they help most: first against gains that get no discount.
 */
export function countAustralia(split: GainSplit) {
  const losses = split.shortLosses + split.longLosses;
  const againstShort = Math.min(losses, split.shortGains);
  const againstLong = Math.min(losses - againstShort, split.longGains);
  const discount = cents((split.longGains - againstLong) / 2);
  return {
    discount,
    taxed: cents(split.shortGains - againstShort + split.longGains - againstLong - discount),
    /** Losses that found no gain this year. */
    later: cents(losses - againstShort - againstLong),
  };
}

/**
 * Spain and Portugal tax what is left of a year's gains after its losses, from the first euro. In
 * Portugal neither counts for coins kept for 365 days or more, article 10 CIRS.
 */
export function countIberia(split: GainSplit) {
  const net = cents(split.shortGains - split.shortLosses);
  return {
    net,
    free: cents(split.longGains - split.longLosses),
    taxed: Math.max(0, net),
    /** Losses that found no gain this year. */
    later: Math.max(0, -net),
  };
}

/** What a year adds to someone's income. */
export const countTaxed = (split: GainSplit, year: number, method: LotMethod) =>
  method === "germany"
    ? countGermany(split, year).taxed
    : method === "australia"
      ? countAustralia(split).taxed
      : countIberia(split).taxed;

/** Whether a sale of these coins counts for taxes at all. In Germany and Portugal old ones don't. */
export const isCounted = (boughtOn: string, soldOn: string, method: LotMethod) =>
  !isOldFree(method) || !isLongTerm(boughtOn, soldOn, method);

/** Countries where coins that were kept for long are tax-free. */
export const isOldFree = (method: LotMethod) => method === "germany" || method === "portugal";

/** Where a loss on coins would go, next to what this year's sales made so far. */
export function spreadLotLoss(loss: number, soFar: GainSplit, year: number, method: LotMethod) {
  const net =
    method !== "australia"
      ? soFar.shortGains - soFar.shortLosses
      : soFar.shortGains + soFar.longGains - soFar.shortLosses - soFar.longLosses;
  const againstGains = Math.min(loss, Math.max(0, net));
  const withIt = { ...soFar, shortLosses: soFar.shortLosses + loss };
  return {
    againstGains,
    counts: cents(countTaxed(soFar, year, method) - countTaxed(withIt, year, method)),
    later: loss - againstGains,
  };
}
