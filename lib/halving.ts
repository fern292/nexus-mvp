/** When half as many new bitcoins come into the world as before. */
export const HALVING = "/market/halving";

export const BLOCKS_EACH = 210_000;
const FIRST_REWARD = 50;
/** There will never be more than this. */
export const MOST_BITCOINS = 21_000_000;
/** What Bitcoin aims for, where nothing better is known. */
const USUAL_SECONDS = 600;

/** The halvings there were, with the time their first block was found. */
export const HALVINGS = [
  { height: 210_000, at: "2012-11-28T15:24:38Z" },
  { height: 420_000, at: "2016-07-09T16:46:13Z" },
  { height: 630_000, at: "2020-05-11T19:23:43Z" },
  { height: 840_000, at: "2024-04-20T00:09:27Z" },
];

/** The newest block: how many came before it, and when it was found. */
export interface Tip {
  height: number;
  at: number;
}

/** New bitcoins in each block from this one on. */
export const rewardAt = (height: number) => FIRST_REWARD / 2 ** Math.floor(height / BLOCKS_EACH);

/** How many bitcoins there are once this block was found. */
export function minedBy(height: number): number {
  let sum = 0;
  for (let from = 0; from <= height; from += BLOCKS_EACH) {
    sum += Math.min(BLOCKS_EACH, height - from + 1) * rewardAt(from);
  }
  return sum;
}

export interface NextHalving {
  height: number;
  reward: number;
  blocksLeft: number;
  /** When it should be, going by how fast blocks came since the last one. */
  expectedAt: number;
  secondsPerBlock: number;
}

export function nextHalving({ height, at }: Tip): NextHalving {
  const next = (Math.floor(height / BLOCKS_EACH) + 1) * BLOCKS_EACH;
  const last = HALVINGS[HALVINGS.length - 1];
  const blocks = height - last.height;
  const pace = (at - Date.parse(last.at)) / 1000 / blocks;
  // Right after one there is too little to go by. More than twice off the aim can't be true.
  const secondsPerBlock =
    blocks >= 2016 && pace > USUAL_SECONDS / 2 && pace < USUAL_SECONDS * 2 ? pace : USUAL_SECONDS;
  const blocksLeft = next - height;
  return {
    height: next,
    reward: rewardAt(next),
    blocksLeft,
    expectedAt: at + blocksLeft * secondsPerBlock * 1000,
    secondsPerBlock,
  };
}

/** A halving that was, with the price on that day and after it. Null when it isn't known. */
export interface PastHalving {
  day: string;
  reward: number;
  price: number | null;
  yearLater: number | null;
  twoYearsLater: number | null;
}

export interface HalvingAnswer {
  tip: Tip;
  reward: number;
  mined: number;
  next: NextHalving;
  /** The latest first. */
  past: PastHalving[];
}

/** The same day so many years later. No halving was on February 29. */
export const yearsLater = (day: string, years: number) =>
  `${Number(day.slice(0, 4)) + years}${day.slice(4)}`;

export const halvingDays = () =>
  HALVINGS.flatMap(({ at }) => [0, 1, 2].map((years) => yearsLater(at.slice(0, 10), years)));
