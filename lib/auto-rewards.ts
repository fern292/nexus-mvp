import { ApiError } from "@/lib/api";
import { askAboutStakes, placeOf } from "@/lib/coin-wallets";
import { formatAddress, formatAmount, formatUsd } from "@/lib/format";
import { logError } from "@/lib/log";
import { SOLANA } from "@/lib/networks";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { MAX_PURCHASES } from "@/lib/purchases";
import { withLock } from "@/lib/scope";
import { readStakeRewards } from "@/lib/stake-rewards";
import type { FoundTrade } from "@/lib/trade-files";

const DAY_MS = 86_400_000;
const CHECK_EVERY_MS = 20 * 60 * 60 * 1000;
const AT_A_TIME = 3;
const TIME_TO_READ_MS = 15_000;
/** Folioheron counts rewards about once a month, and one more end is needed to know the first. */
const stepsSince = (day: Date) => Math.ceil((Date.now() - day.getTime()) / (25 * DAY_MS)) + 1;

const contract = SOLANA.native.contract;
const dayOf = (date: Date) => date.toISOString().slice(0, 10);

/** What a wallet goes by, which is also written with what happened in it. */
export const walletName = (w: { label: string | null; ensName: string | null; address: string }) =>
  w.label || w.ensName || formatAddress(w.address);

/** Yesterday, so that what comes in on the day someone switches this on still counts. */
export const rewardsFromNow = () => new Date(dayOf(new Date(Date.now() - DAY_MS)));

/** Switch writing down the rewards of a wallet on, from now, or off. */
export async function setAutoRewards(userId: string, id: string, isOn: boolean): Promise<void> {
  const wallet = await prisma.wallet.findFirst({ where: { id, userId } });
  if (!wallet) throw new ApiError(404, "Wallet not found");
  if (isOn && placeOf(wallet.address) !== SOLANA) {
    throw new ApiError(400, "Only Solana wallets get rewards that Folioheron can read by itself");
  }
  if (isOn === (wallet.rewardsUntil !== null)) return;
  await prisma.wallet.update({
    where: { id },
    data: { rewardsUntil: isOn ? rewardsFromNow() : null, rewardsCheckedAt: null },
  });
}

/**
 * Rewards as they were written down before. SOL that was unstaked since can change what an old
 * month seems to have brought, and that mustn't count as another reward.
 */
export async function asWrittenDown(
  userId: string,
  place: string,
  rewards: FoundTrade[]
): Promise<FoundTrade[]> {
  const written = await prisma.purchase.findMany({
    where: { userId, contract, isReward: true, place },
    select: { boughtOn: true, amount: true },
  });
  const amounts = new Map(written.map((r) => [dayOf(r.boughtOn), r.amount]));
  return rewards.map((r) => ({ ...r, amount: amounts.get(r.day) ?? r.amount }));
}

async function addRewards(wallet: {
  id: string;
  userId: string;
  address: string;
  label: string | null;
  ensName: string | null;
  rewardsUntil: Date | null;
}): Promise<number> {
  const { id, userId } = wallet;
  const since = wallet.rewardsUntil!;
  const until = Date.now() + TIME_TO_READ_MS;
  const stakes = await askAboutStakes(wallet.address, { tries: 2, until });
  const { rewards } = await readStakeRewards(
    stakes.map((s) => s.pubkey),
    until,
    stepsSince(since)
  );
  // Without a price it isn't known what they count for. The next look may know.
  const unpriced = rewards.filter((r) => r.usd === null).map((r) => r.day);
  const fresh = rewards.filter(
    (r) => r.usd !== null && r.day > dayOf(since) && unpriced.every((day) => r.day < day)
  );
  if (fresh.length === 0) return 0;

  const place = walletName(wallet);
  const last = fresh.reduce((latest, r) => (r.day > latest ? r.day : latest), "");
  const added = await withLock(userId, async (tx) => {
    // Another look may have been first, or the switch was turned off meanwhile.
    const claim = await tx.wallet.updateMany({
      where: { id, rewardsUntil: since },
      data: { rewardsUntil: new Date(last) },
    });
    if (claim.count === 0) return [];
    const [count, written] = await Promise.all([
      tx.purchase.count({ where: { userId } }),
      tx.purchase.findMany({
        where: { userId, contract, isReward: true, place },
        select: { boughtOn: true },
      }),
    ]);
    // Someone may have brought them in by hand already.
    const days = new Set(written.map((r) => dayOf(r.boughtOn)));
    const wanted = fresh.filter((r) => !days.has(r.day)).slice(0, MAX_PURCHASES - count);
    await tx.purchase.createMany({
      data: wanted.map(({ day, amount, usd }) => ({
        userId,
        contract,
        kind: "BUY" as const,
        isReward: true,
        boughtOn: new Date(day),
        amount,
        paidUsd: usd!,
        place,
      })),
    });
    return wanted;
  });
  if (added.length === 0) return 0;
  const sum = (of: (r: FoundTrade) => number) => added.reduce((total, r) => total + of(r), 0);
  await notify({
    userId,
    title: "Staking rewards written down",
    message: `${formatAmount(sum((r) => r.amount))} SOL, worth ${formatUsd(sum((r) => r.usd!))} when they came in. They are under Purchases and sales.`,
    path: "/portfolio/history",
  });
  return added.length;
}

/** Write down new rewards for a few of the wallets that want it, those not looked at longest first. */
export async function addDueRewards(): Promise<number> {
  const due = await prisma.wallet.findMany({
    where: {
      rewardsUntil: { not: null },
      OR: [
        { rewardsCheckedAt: null },
        { rewardsCheckedAt: { lt: new Date(Date.now() - CHECK_EVERY_MS) } },
      ],
    },
    orderBy: { rewardsCheckedAt: { sort: "asc", nulls: "first" } },
    take: AT_A_TIME,
  });
  const counts = await Promise.all(
    due.map(async (wallet) => {
      const { id, rewardsCheckedAt } = wallet;
      const claim = await prisma.wallet.updateMany({
        where: { id, rewardsCheckedAt },
        data: { rewardsCheckedAt: new Date() },
      });
      if (claim.count === 0) return 0;
      return addRewards(wallet).catch((err) => {
        logError("[cron] Staking rewards failed:", err);
        return 0;
      });
    })
  );
  return counts.reduce((a, b) => a + b, 0);
}
