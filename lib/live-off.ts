export const LIVE_OFF = "/market/live-off-coins";

/** Coins someone sells a little of every month. Percentages are for a year. */
export interface LiveOff {
  worth: number;
  /** What is needed each month, in the first year. */
  monthly: number;
  /** How much the price of the coins rises. Below zero it falls. */
  growth: number;
  /** How much everything else gets more expensive, so that more is needed each year. */
  inflation: number;
}

/** Further than this nobody can guess. */
export const MOST_YEARS = 50;
/** How long a plan should at least last, for the amount that is suggested. */
export const LONG_YEARS = 30;

/** What can be chosen, in percent a year. */
export const GROWTHS = [-10, -5, 0, 5, 10, 15, 20];
export const isInflation = (percent: number) => percent >= 0 && percent <= 50;

const eachMonth = (percent: number) => (1 + percent / 100) ** (1 / 12);

/** How many whole months are paid for, or null when it is more than MOST_YEARS. */
export function monthsPaid({ worth, monthly, growth, inflation }: LiveOff): number | null {
  const grows = eachMonth(growth);
  let left = worth;
  for (let month = 0; month < MOST_YEARS * 12; month++) {
    const needed = monthly * (1 + inflation / 100) ** Math.floor(month / 12);
    // Typed numbers can leave a speck of difference.
    if (left < needed * (1 - 1e-9)) return month;
    left = (left - needed) * grows;
  }
  return null;
}

/** The most that can be taken in the first months for the coins to last that long. */
export function mostMonthly(
  { worth, growth, inflation }: Omit<LiveOff, "monthly">,
  years = LONG_YEARS
): number {
  const grows = eachMonth(growth);
  let needed = 0;
  for (let month = 0; month < years * 12; month++) {
    needed += (1 + inflation / 100) ** Math.floor(month / 12) / grows ** month;
  }
  return worth / needed;
}

/** What else could happen. Bad years at the start do the most harm. */
export const otherCourses = (plan: LiveOff) => [
  { id: "halved", plan: { ...plan, worth: plan.worth / 2 } },
  { id: "flat", plan: { ...plan, growth: 0 } },
  { id: "falling", plan: { ...plan, growth: -10 } },
];
