export const MINING = "/market/mining";
/** When someone last looked up the machines and their prices. */
export const MACHINES_CHECKED = "2026-12-31";

/** What the whole network does, the same for every machine. */
export interface MiningNow {
  /** How hard it is to find a block, as the network writes it down. */
  difficulty: number;
  /** New bitcoins in each block. */
  reward: number;
  priceUsd: number;
}

export interface Machine {
  id: string;
  name: string;
  /** How many trillion tries it makes each second. */
  terahash: number;
  watts: number;
  /** What a new one costs. Null where no shop named a price. */
  usd: number | null;
}

export const MACHINES: Machine[] = [
  { id: "s21-xp", name: "Antminer S21 XP", terahash: 270, watts: 3645, usd: 2498 },
  { id: "s21-pro", name: "Antminer S21 Pro", terahash: 245, watts: 3675, usd: 1735 },
  { id: "s21", name: "Antminer S21", terahash: 200, watts: 3500, usd: 854 },
  { id: "s23-hyd", name: "Antminer S23 Hyd", terahash: 580, watts: 5510, usd: 9590 },
  { id: "avalon-q", name: "Avalon Q", terahash: 90, watts: 1674, usd: null },
  { id: "bitaxe", name: "Bitaxe Gamma", terahash: 1.2, watts: 18, usd: 101 },
];

/** Nearly everyone mines in a group that shares what it finds, and keeps about this much. */
export const POOL_PERCENT = 2;
/** What a kilowatt-hour costs in many homes, in dollars. */
export const USUAL_POWER_USD = 0.17;

const DAY_SECONDS = 86_400;
/** How many tries a block takes on average, for each step of difficulty. */
const TRIES = 2 ** 32;

/** How many bitcoins a machine earns in a day, going by today. */
export const minedPerDay = (terahash: number, { difficulty, reward }: MiningNow) =>
  ((terahash * 1e12 * DAY_SECONDS) / (difficulty * TRIES)) * reward * (1 - POOL_PERCENT / 100);

export interface MiningAnswer {
  coinsPerDay: number;
  earnedPerDay: number;
  powerPerDay: number;
  /** Below zero when electricity costs more than what comes in. */
  profitPerDay: number;
  /** What a kilowatt-hour can cost at most for it not to lose money. */
  mostForPower: number;
  /** How long until the machine is paid for. Null when it never is, or without a price. */
  daysToPay: number | null;
  /** How many bitcoins the price of the machine would buy instead. */
  coinsInstead: number | null;
}

/** All in dollars. */
export function workOut(
  machine: Machine,
  now: MiningNow,
  powerUsd: number,
  machineUsd: number | null
): MiningAnswer {
  const coinsPerDay = minedPerDay(machine.terahash, now);
  const earnedPerDay = coinsPerDay * now.priceUsd;
  const kilowattHours = (machine.watts * 24) / 1000;
  const powerPerDay = kilowattHours * powerUsd;
  const profitPerDay = earnedPerDay - powerPerDay;
  return {
    coinsPerDay,
    earnedPerDay,
    powerPerDay,
    profitPerDay,
    mostForPower: earnedPerDay / kilowattHours,
    daysToPay: machineUsd !== null && profitPerDay > 0 ? machineUsd / profitPerDay : null,
    coinsInstead: machineUsd === null ? null : machineUsd / now.priceUsd,
  };
}
