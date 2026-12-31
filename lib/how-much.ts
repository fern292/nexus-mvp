export const HOW_MUCH = "/market/how-much";

export interface Means {
  /** What someone needs to live for a month. */
  monthly: number;
  savings: number;
  /** What of that they'll need within the next years anyway. */
  soon: number;
  /** What they already have in crypto. */
  crypto: number;
  hasDebts: boolean;
}

/** How many months of expenses to keep aside for a broken car or a lost job. */
export const CUSHION_MONTHS = 3;
/** Parts of what someone invests, in percent: careful, in between, and the most. */
export const PARTS = [1, 3, 5] as const;
const USUAL = PARTS[1];
/** Bitcoin has lost about this much several times, in percent. */
export const CRASH = 80;

export type Advice =
  | { state: "debts" }
  /** The savings don't even cover a rainy day. */
  | { state: "cushion"; missing: number }
  /** Already as much as the most careful advice allows, or more. */
  | { state: "enough"; percent: number; most: number }
  | {
      state: "some";
      /** What is left to invest, crypto included. */
      free: number;
      /** How much more to put in, for the part in between. */
      more: number;
      lost: number;
      rows: Array<{ percent: number; total: number; lost: number }>;
    };

/** How much of someone's savings could go into crypto without hurting them if it were lost. */
export function adviseOn({ monthly, savings, soon, crypto, hasDebts }: Means): Advice {
  if (hasDebts) return { state: "debts" };
  const left = savings - monthly * CUSHION_MONTHS - soon;
  if (left <= 0) return { state: "cushion", missing: Math.abs(left) };
  const free = left + crypto;
  const part = (percent: number) => (free * percent) / 100;
  if (crypto >= part(USUAL)) {
    return { state: "enough", percent: (crypto / free) * 100, most: part(PARTS[2]) };
  }
  return {
    state: "some",
    free,
    more: part(USUAL) - crypto,
    lost: (part(USUAL) * CRASH) / 100,
    rows: PARTS.map((percent) => ({
      percent,
      total: part(percent),
      lost: (part(percent) * CRASH) / 100,
    })),
  };
}
