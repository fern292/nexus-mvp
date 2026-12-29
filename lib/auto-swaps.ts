import type { Wallet } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { walletName } from "@/lib/auto-rewards";
import { findsEveryToken } from "@/lib/chain";
import { placeOf } from "@/lib/coin-wallets";
import { importTrades } from "@/lib/import-trades";
import { logError } from "@/lib/log";
import { BITCOIN } from "@/lib/networks";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { readPast } from "@/lib/wallet-past";

const DAY_MS = 86_400_000;
const AT_A_TIME = 3;
/** Before looking again at a wallet that couldn't be read completely. */
const TRY_AGAIN_MS = 6 * 60 * 60 * 1000;
/** How many days a network that doesn't answer can keep a day from being done. */
const PATIENCE_DAYS = 3;
const MAX_PLACE = 60;

const dayOf = (date: Date) => date.toISOString().slice(0, 10);
/** Midnight UTC, some days ago. */
const daysAgo = (days: number) => new Date(dayOf(new Date(Date.now() - days * DAY_MS)));

/** Swaps from today on. */
export const swapsFromNow = () => daysAgo(1);

/** Whether a wallet's swaps can be told from its transactions. Bitcoin has none. */
export const hasSwaps = (address: string) => {
  const place = placeOf(address);
  return place ? place !== BITCOIN : findsEveryToken();
};

/** Switch writing down the swaps of a wallet on, from today, or off. */
export async function setAutoSwaps(userId: string, id: string, isOn: boolean): Promise<void> {
  const wallet = await prisma.wallet.findFirst({
    where: { id, userId },
    include: { sample: { select: { walletId: true } } },
  });
  if (!wallet) throw new ApiError(404, "Wallet not found");
  if (isOn && (wallet.sample || !hasSwaps(wallet.address))) {
    throw new ApiError(400, "Folioheron can't read swaps in this wallet");
  }
  if (isOn === (wallet.swapsUntil !== null)) return;
  await prisma.wallet.update({
    where: { id },
    data: { swapsUntil: isOn ? swapsFromNow() : null, swapsCheckedAt: null },
  });
}

/** Write down the swaps of the days that are over, and say which coins they were of. */
async function addSwaps(wallet: Wallet): Promise<number> {
  const { id, userId } = wallet;
  const until = wallet.swapsUntil!;
  const yesterday = daysAgo(1);
  const wallets = await prisma.wallet.findMany({ where: { userId } });
  const { trades, unread } = await readPast(userId, wallet, wallets, dayOf(until));
  // Today isn't over, and a day is only looked at once.
  const wanted = trades.filter((t) => t.day > dayOf(until) && t.day <= dayOf(yesterday));

  // Turned off while it was being read.
  const isStillOn = await prisma.wallet.count({ where: { id, swapsUntil: until } });
  if (!isStillOn) return 0;
  const place = walletName(wallet).slice(0, MAX_PLACE);
  // What is written down already, by hand or by an earlier look, is passed over there.
  const answer =
    wanted.length > 0
      ? await importTrades({ id: userId }, { trades: wanted, place, save: true })
      : null;

  // A network that was out of reach gets some days to come back. Then the others go on without it.
  const given = daysAgo(1 + PATIENCE_DAYS);
  const done = unread.length === 0 ? yesterday : given > until ? given : until;
  if (done > until) {
    await prisma.wallet.updateMany({
      where: { id, swapsUntil: until },
      data: { swapsUntil: done },
    });
  }
  const added = answer?.saved?.length ?? 0;
  if (!answer || added === 0) return 0;
  const symbols = answer.coins.map((coin) => coin.symbol).join(", ");
  const missing = answer.unpriced.join(", ");
  await notify({
    userId,
    title: "Swaps written down",
    message: missing
      ? `Traded in ${place}: ${symbols}. It's under Purchases and sales. Nobody knows what this cost that day, so write it down yourself: ${missing}.`
      : `Traded in ${place}: ${symbols}. It's under Purchases and sales.`,
    path: "/portfolio/history",
  });
  return added;
}

/** Write down new swaps for a few of the wallets that want it, those not looked at longest first. */
export async function addDueSwaps(): Promise<number> {
  const due = await prisma.wallet.findMany({
    where: {
      swapsUntil: { lt: daysAgo(1) },
      OR: [
        { swapsCheckedAt: null },
        { swapsCheckedAt: { lt: new Date(Date.now() - TRY_AGAIN_MS) } },
      ],
    },
    orderBy: { swapsCheckedAt: { sort: "asc", nulls: "first" } },
    take: AT_A_TIME,
  });
  const counts = await Promise.all(
    due.map(async (wallet) => {
      const { id, swapsCheckedAt } = wallet;
      const claim = await prisma.wallet.updateMany({
        where: { id, swapsCheckedAt },
        data: { swapsCheckedAt: new Date() },
      });
      if (claim.count === 0) return 0;
      return addSwaps(wallet).catch((err) => {
        logError("[cron] Swaps failed:", err);
        return 0;
      });
    })
  );
  return counts.reduce((a, b) => a + b, 0);
}
