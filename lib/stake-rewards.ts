import { askInTurn, askSolana, solanaUrls } from "@/lib/coin-wallets";
import { inParallel } from "@/lib/in-parallel";
import { SOLANA } from "@/lib/networks";
import { getDailyPrices } from "@/lib/prices";
import type { FoundTrade } from "@/lib/trade-files";

/**
 * Solana pays for staking at the end of each epoch, without a transaction. It can be asked what an
 * account got in one of them. That is slow, so Folioheron asks about every 28th, and what an account
 * grew by in between is what it got. An epoch took two days for years, and about one since the end
 * of 2026.
 */
export const STEP = 28;
/** Two years or more. */
const MAX_STEPS = 26;
const MAX_ACCOUNTS = 40;
/** How far growth can be from what the rewards at both ends say, before it was something else. */
const MAX_OFF = 0.25;
const AT_ONCE = 4;

/** An account with staked SOL, and the epochs it was put to work and taken out of it. */
export interface Stake {
  pubkey: string;
  from: number;
  until: number;
}
interface Reward {
  amount: number;
  postBalance: number;
  effectiveSlot: number;
}

/** What one account got after epoch `a`, up to and with epoch `b`, in lamports. */
export function rewardBetween(
  stake: Stake,
  a: number,
  b: number,
  atA: Reward | null,
  atB: Reward | null
): number {
  const start = Math.max(a, stake.from);
  const count = Math.max(0, Math.min(b, stake.until) - start);
  if (atA && atB) {
    const usual = (count * (atA.amount + atB.amount)) / 2;
    const growth = atB.postBalance - atA.postBalance;
    // Otherwise SOL was put in or taken out, and only the usual is known.
    return Math.abs(growth - usual) <= usual * MAX_OFF ? growth : usual;
  }
  return count * (atB ?? atA ?? { amount: 0 }).amount;
}

async function readStakes(url: string, pubkeys: string[], until: number): Promise<Stake[]> {
  const { value } = await askSolana<{
    value: Array<{
      data: {
        parsed?: {
          info?: {
            stake?: { delegation: { activationEpoch: string; deactivationEpoch: string } } | null;
          };
        };
      };
    } | null>;
  }>(url, "getMultipleAccounts", [pubkeys, { encoding: "jsonParsed" }], { tries: 2, until });
  return value.flatMap((account, i) => {
    const delegation = account?.data.parsed?.info?.stake?.delegation;
    return delegation
      ? [
          {
            pubkey: pubkeys[i],
            from: Number(delegation.activationEpoch),
            until: Number(delegation.deactivationEpoch),
          },
        ]
      : [];
  });
}

/** The days from one to another, the first one not included. */
function daysBetween(first: string, last: string): string[] {
  const days: string[] = [];
  for (let day = Date.parse(last); day > Date.parse(first); day -= 86_400_000) {
    days.push(new Date(day).toISOString().slice(0, 10));
  }
  return days;
}

/**
 * What someone's staked SOL earned, about once a month, at the usual price of that month. It only
 * has whole steps, which are the same whenever someone looks, so nothing is written down twice.
 * `since` is the first day it goes back to when there is more.
 */
export async function readStakeRewards(
  pubkeys: string[],
  until: number,
  /** For whoever only wants the latest. */
  maxSteps = MAX_STEPS
): Promise<{ rewards: FoundTrade[]; since: string | null }> {
  if (pubkeys.length === 0) return { rewards: [], since: null };
  const urls = solanaUrls();
  const { stakes, last } = await askInTurn(urls, async (url) => {
    const [found, { epoch }] = await Promise.all([
      readStakes(url, pubkeys.slice(0, MAX_ACCOUNTS), until),
      askSolana<{ epoch: number }>(url, "getEpochInfo", [], { tries: 2, until }),
    ]);
    return { stakes: found, last: Math.floor((epoch - 1) / STEP) * STEP };
  });
  const first = Math.min(...stakes.map((s) => s.from));
  if (stakes.length === 0 || first >= last) return { rewards: [], since: null };

  // Nothing was paid at the first of these, which is from before the oldest one started.
  const start = Math.max(
    Math.floor(first / STEP) * STEP,
    last - Math.min(maxSteps, MAX_STEPS) * STEP
  );
  const epochs = Array.from({ length: (last - start) / STEP + 1 }, (_, i) => last - i * STEP);
  const answers: Array<{ rewards: Array<Reward | null>; day: string | null }> = [];
  const { error } = await inParallel(epochs, AT_ONCE, until, async (epoch, i) => {
    if (epoch <= first) {
      answers[i] = { rewards: stakes.map(() => null), day: null };
      return;
    }
    answers[i] = await askInTurn(urls, async (url) => {
      const options = { tries: 5, until, timeout: 30_000 };
      const rewards = await askSolana<Array<Reward | null>>(
        url,
        "getInflationReward",
        [stakes.map((s) => s.pubkey), { epoch }],
        options
      );
      const slot = rewards.find((r) => r)?.effectiveSlot;
      const time = slot ? await askSolana<number>(url, "getBlockTime", [slot], options) : null;
      return { rewards, day: time ? new Date(time * 1000).toISOString().slice(0, 10) : null };
    });
  });
  // The latest come first, so what was read before time was up is still of use.
  const gap = epochs.findIndex((_, i) => !answers[i]);
  const known = gap === -1 ? epochs.length : gap;
  if (known < 2) throw error ?? new Error("Solana took too long");

  const parts: Array<{ day: string; from: string; amount: number }> = [];
  for (let i = 0; i + 1 < known; i++) {
    const [now, before] = [answers[i], answers[i + 1]];
    if (!now.day) continue;
    const lamports = stakes.reduce(
      (sum, stake, n) =>
        sum + rewardBetween(stake, epochs[i + 1], epochs[i], before.rewards[n], now.rewards[n]),
      0
    );
    const from =
      before.day ??
      new Date(Date.parse(now.day) - STEP * 2 * 86_400_000).toISOString().slice(0, 10);
    if (lamports >= 1) parts.push({ day: now.day, from, amount: Math.round(lamports) / 1e9 });
  }
  const { contract, symbol } = SOLANA.native;
  const prices = await getDailyPrices(
    contract,
    parts.flatMap((p) => [p.from, p.day])
  );
  const rewards = parts.map(({ day, from, amount }): FoundTrade => {
    const paid = daysBetween(from, day).flatMap((d) => prices.get(d) ?? []);
    const price = paid.reduce((sum, usd) => sum + usd, 0) / paid.length;
    const usd = paid.length > 0 ? amount * price : null;
    return { kind: "BUY", isReward: true, day, symbol, contract, amount, usd };
  });
  const isCut = known < epochs.length || start > first || pubkeys.length > MAX_ACCOUNTS;
  return { rewards, since: isCut ? (answers[known - 1].day ?? parts.at(-1)?.day ?? null) : null };
}
