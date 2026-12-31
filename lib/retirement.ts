export const RETIREMENT = "/market/retirement";
/** The last day someone looked up the rules and usual fees on the page. */
export const RETIREMENT_CHECKED = "2026-12-31";
export const IRS_LIMITS =
  "https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500";

export interface Plan {
  /** What goes in once. */
  amount: number;
  years: number;
  /** How far the price goes up a year, in percent. */
  growth: number;
  /** Tax on the gain of coins outside of such an account, in percent. */
  tax: number;
  /** What a fund costs a year, in percent. */
  fund: number;
  /** What an account with real coins costs at each purchase and sale, in percent. */
  trade: number;
}

/** What someone can take out in the end: with coins of their own, a fund, or coins in an account. */
export function comparePlans({ amount, years, growth, tax, fund, trade }: Plan) {
  const grown = (1 + growth / 100) ** years;
  const own = amount * grown;
  return {
    own: own - (Math.max(0, own - amount) * tax) / 100,
    fund: own * (1 - fund / 100) ** years,
    coins: own * (1 - trade / 100) ** 2,
  };
}

export const isYears = (years: number) => years >= 1 && years <= 60;
export const isGrowth = (percent: number) => percent >= 0 && percent <= 100;
/** Fees and taxes. */
export const isPart = (percent: number) => percent >= 0 && percent < 100;

export const RETIREMENT_RULES = [
  "You can put in up to $7,500 a year in 2027, or $8,600 from the year you turn 50. That is for all your IRAs together.",
  "Only money can go in. Coins you already have must be sold first, and that sale is taxed.",
  "If you take money out before you are 59½, you often pay 10% on top of the normal tax.",
  "This comparison counts a Roth account: you put in money that was taxed, and take it out without tax. With a traditional one, what you take out is taxed like pay.",
  "In such an account, you can't use a loss for your taxes.",
];

export const RETIREMENT_TIPS = [
  "A company holds the coins for you. If you keep the keys at home, the tax office may treat it as if you had taken everything out.",
  "Ask for all the fees in writing. Some accounts also charge $250 a year or more, or fees to open and close them.",
  "Ask whether you can ever get the coins themselves, or only money.",
  "Did someone call you, or promise a fixed gain? Then stay away. Retirement money is what scammers want most.",
  "Crypto can lose more than half within a year. The closer you are to retirement, the less of it should be in there.",
];
