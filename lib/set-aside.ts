import { countBrazil } from "@/lib/brazil";
import { countFrance } from "@/lib/france";
import { countAustralia, countGermany, countIberia, splitByAge } from "@/lib/lot-rules";
import { type SoldLot, splitGains, type TaxMethod } from "@/lib/tax-report";

export const SET_ASIDE = "/portfolio/set-aside";

/** In percent. `income` is what someone pays on their salary, and `gains` what goes for gains. */
export interface Rates {
  income?: number;
  gains?: number;
}

/**
 * What to begin with until someone types their own. Rather too high than too low, as money left over
 * is a nicer surprise. A country without one of the two doesn't need it.
 */
export const USUAL_RATES: Record<TaxMethod, Rates> = {
  first: { income: 24, gains: 15 },
  average: { income: 30 },
  uk: { income: 20, gains: 24 },
  germany: { income: 35 },
  australia: { income: 32 },
  // In steps that are the same for everyone, see SPANISH_STEPS.
  spain: {},
  france: { income: 30, gains: 31.4 },
  portugal: { gains: 28 },
  brazil: { gains: 15 },
};

/** What the first pounds of gains in a year are free of, since 2024/25. */
export const UK_FREE = 3000;
/** Below this, rewards and other income of that kind are free in Germany. */
export const GERMAN_REWARDS = 256;
/** Up to how much each rate goes for savings income in Spain. */
const SPANISH_STEPS = [
  [6_000, 19],
  [50_000, 21],
  [200_000, 23],
  [300_000, 27],
  [Infinity, 30],
] as const;

export type PartKind = "gains" | "short" | "long" | "half" | "rewards";

/** Something that is taxed. */
export interface Part {
  kind: PartKind;
  taxed: number;
  /** In percent, on average where it goes in steps. */
  rate: number;
  tax: number;
}

export interface SetAside {
  parts: Part[];
  tax: number;
  /** Sales nobody knows the cost of, which aren't in it. */
  unknown: number;
}

type Lot = SoldLot<{ contract: string }>;
interface Year {
  year: number;
  lots: Lot[];
  rewards: Array<{ usd: number }>;
}

const cents = (amount: number) => Math.round(amount * 100) / 100;
const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

function spanishTax(taxed: number): number {
  let from = 0;
  let tax = 0;
  for (const [upTo, rate] of SPANISH_STEPS) {
    if (taxed <= from) break;
    tax += ((Math.min(taxed, upTo) - from) * rate) / 100;
    from = upTo;
  }
  return tax;
}

/** The gains that are taxed, by the rate they go under. */
function taxedGains(method: TaxMethod, { year, lots }: Year): Array<[PartKind, number]> {
  const known = lots.filter((lot) => lot.gainUsd !== null);
  switch (method) {
    case "first": {
      const split = splitByAge(known);
      const short = split.shortGains - split.shortLosses;
      const long = split.longGains - split.longLosses;
      // What one lost comes off what the other made.
      return [
        ["short", short + Math.min(0, long)],
        ["long", long + Math.min(0, short)],
      ];
    }
    case "average":
      return [["half", sum(known.map((lot) => lot.gainUsd!)) / 2]];
    case "uk": {
      const { gainsUsd, lossesUsd } = splitGains(known);
      return [["gains", gainsUsd - lossesUsd - UK_FREE]];
    }
    case "germany":
      return [["gains", countGermany(splitByAge(known), year).taxed]];
    case "australia":
      return [["gains", countAustralia(splitByAge(known)).taxed]];
    case "spain":
    case "portugal":
      return [["gains", countIberia(splitByAge(known)).taxed]];
    case "france":
      return [["gains", countFrance(lots).taxed]];
    case "brazil":
      return [["gains", sum(countBrazil(known).map((month) => month.taxed))]];
  }
}

/** Rewards that are taxed as they come in. Portugal waits until they are sold, and so does this for Brazil. */
function taxedRewards(method: TaxMethod, rewards: Year["rewards"]): number {
  const all = sum(rewards.map((r) => r.usd));
  if (method === "portugal" || method === "brazil") return 0;
  return method === "germany" && all < GERMAN_REWARDS ? 0 : all;
}

/** Which of someone's rates a part goes under. */
const rateOf = (method: TaxMethod, kind: PartKind, rates: Rates): number => {
  const isIncome =
    kind === "rewards" ||
    kind === "short" ||
    kind === "half" ||
    method === "germany" ||
    method === "australia";
  return (isIncome ? rates.income : rates.gains) ?? 0;
};

/** What a year's sales and rewards may cost in taxes. An estimate, as the rest of someone's income isn't known. */
export function workOutSetAside(method: TaxMethod, year: Year, rates: Rates): SetAside {
  const taxed = [
    ...taxedGains(method, year),
    ["rewards", taxedRewards(method, year.rewards)] as [PartKind, number],
  ]
    .map(([kind, amount]) => ({ kind, taxed: cents(amount) }))
    .filter((part) => part.taxed > 0);
  const total = sum(taxed.map((part) => part.taxed));
  const parts = taxed.map(({ kind, taxed }) => {
    // In Spain all of it goes up the steps together.
    const rate =
      method === "spain" ? (spanishTax(total) / total) * 100 : rateOf(method, kind, rates);
    return { kind, taxed, rate, tax: cents((taxed * rate) / 100) };
  });
  return {
    parts,
    tax: cents(sum(parts.map((part) => part.tax))),
    unknown: year.lots.filter((lot) => lot.gainUsd === null).length,
  };
}

/** A rate as someone typed it. Null when it isn't one. */
export const parseRate = (rate: number): number | null =>
  Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : null;

export type OwnRates = Partial<Record<TaxMethod, Rates>>;

/** What a browser had kept, without anything that isn't a rate. */
export function readOwnRates(text: string | null): OwnRates {
  const own: OwnRates = {};
  try {
    const kept = JSON.parse(text ?? "") as Record<string, Record<string, unknown> | null>;
    for (const method of Object.keys(USUAL_RATES) as TaxMethod[]) {
      for (const name of Object.keys(USUAL_RATES[method]) as Array<keyof Rates>) {
        const rate = kept?.[method]?.[name];
        if (typeof rate === "number" && parseRate(rate) !== null) {
          own[method] = { ...own[method], [name]: rate };
        }
      }
    }
  } catch {
    // Nothing was kept.
  }
  return own;
}
