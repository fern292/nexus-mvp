import { getHoldings, type Holding } from "@/lib/chain";
import { notify } from "@/lib/notify";
import { placeOf, readCoinWallet } from "@/lib/coin-wallets";
import { formatAddress, formatBalance, toAmount } from "@/lib/format";
import { logError } from "@/lib/log";
import { elsewhere, NETWORKS, owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";

/** Less than this is what a network asks for a transaction, more often than coins sent. */
export const MIN_LEFT_USD = 1;
const REPEAT_MS = 10 * 60 * 1000;
const SECOND_LOOK_MS = 2_000;

interface Balance {
  chainId: number;
  contract: string;
  balance: string;
}

export interface Stored extends Balance {
  symbol: string | null;
  name: string | null;
  decimals: number;
  priceUsd: number | null;
}

export interface Left extends Stored {
  amount: bigint;
  /** How many are still there. */
  now: bigint;
}

/** All of a coin on one network, whether it is lent out or not. */
const totalOf = (list: Balance[], { chainId, contract }: Balance) =>
  list
    .filter((b) => b.chainId === chainId && b.contract === contract)
    .reduce((sum, b) => sum + BigInt(b.balance), BigInt(0));

/** What a wallet has less of than before. Lending a coin out or getting it back changes nothing. */
export function findLeft(
  before: Stored[],
  after: Balance[],
  priceOf: (contract: string) => number | undefined
): Left[] {
  const coins = new Map(before.map((b) => [`${b.chainId} ${b.contract}`, b]));
  return [...coins.values()].flatMap((coin) => {
    if (owedCoin(coin.contract)) return [];
    const now = totalOf(after, coin);
    const amount = totalOf(before, coin) - now;
    const price = priceOf(coin.contract) ?? coin.priceUsd ?? 0;
    const usd = toAmount(amount.toString(), coin.decimals) * price;
    return usd >= MIN_LEFT_USD ? [{ ...coin, amount, now }] : [];
  });
}

const isGoneFrom = (holdings: Holding[], coin: Left) =>
  totalOf(
    holdings.map((h) => ({ ...h, chainId: coin.chainId })),
    coin
  ) <= coin.now;

/**
 * A server of a network that lags behind can show the balance from before coins arrived, which
 * looks as if they left again. Only then, look a second time.
 */
async function isStillGone(wallet: { id: string; address: string }, coin: Left): Promise<boolean> {
  const arrivals = await prisma.arrival.findMany({
    where: {
      walletId: wallet.id,
      contract: coin.contract,
      createdAt: { gt: new Date(Date.now() - REPEAT_MS) },
    },
    select: { amount: true },
  });
  if (!arrivals.some((a) => BigInt(a.amount) === coin.amount)) return true;
  await new Promise((resolve) => setTimeout(resolve, SECOND_LOOK_MS));
  try {
    const place = placeOf(wallet.address);
    if (place) return isGoneFrom(await readCoinWallet(wallet.address, place), coin);
    const network = NETWORKS.find((n) => n.id === coin.chainId)!;
    return isGoneFrom((await getHoldings(wallet.address, network)).holdings, coin);
  } catch (err) {
    logError("[sync] The second look failed:", err);
    // Better one warning too many.
    return true;
  }
}

/** Tell someone who asked for it that coins left their wallet, and what came in their place. */
export async function warnAboutLeft(
  wallet: { id: string; userId: string; address: string; label: string | null; isDemo: boolean },
  coins: Left[],
  arrived: string[]
): Promise<void> {
  if (coins.length === 0) return;
  const { userId } = wallet;
  const alerts = await prisma.alert.findMany({
    where: { userId, type: "COINS_LEFT", isActive: true },
  });
  if (alerts.length === 0) return;

  const sure = wallet.isDemo
    ? coins
    : (
        await Promise.all(coins.map(async (c) => ((await isStillGone(wallet, c)) ? [c] : [])))
      ).flat();
  if (sure.length === 0) return;

  const some = (list: string[]) =>
    `${list.slice(0, 5).join(", ")}${list.length > 5 ? ` and ${list.length - 5} more` : ""}`;
  const left = some(
    sure.map((c) => {
      const network = elsewhere(c.chainId, c.contract);
      const text = `${formatBalance(c.amount.toString(), c.decimals)} ${c.symbol || c.name || c.contract}`;
      return network ? `${text} on ${network}` : text;
    })
  );
  const title = `Coins left ${wallet.label || formatAddress(wallet.address)}`;
  const message =
    arrived.length > 0
      ? `Sent: ${left}. Received: ${some(arrived)}. If this wasn't you, open Help and read “If coins left without you”.`
      : `Sent: ${left}. If this wasn't you, open Help and read “If coins left without you”.`;

  // The same balance can come by twice, while the servers of a network catch up with each other.
  const isRepeat = await prisma.notification.findFirst({
    where: { userId, title, message, createdAt: { gt: new Date(Date.now() - REPEAT_MS) } },
    select: { id: true },
  });
  if (isRepeat) return;
  for (const alert of alerts) {
    await prisma.alert.update({ where: { id: alert.id }, data: { triggeredAt: new Date() } });
    await notify({ userId, alertId: alert.id, title, message });
  }
}
