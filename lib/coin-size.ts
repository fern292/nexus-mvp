/** From this total up, coins that arrive get the longer sound. Change it here. */
export const BIG_ARRIVAL_USD = 100;

export type CoinSize = "few" | "many";

/** Which sound fits: several coins that arrive together count as one amount. */
export function coinSize(arrivals: Array<{ valueUsd: number | null }>): CoinSize {
  const total = arrivals.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);
  return total >= BIG_ARRIVAL_USD ? "many" : "few";
}
