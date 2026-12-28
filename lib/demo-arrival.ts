import { ApiError } from "@/lib/api";
import type { CoinSize } from "@/lib/coin-size";
import { demoToken, fallbackPrices } from "@/lib/demo";
import type { Holding } from "@/lib/chain";
import { syncWallet } from "@/lib/portfolio";
import { getPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { walletsIn, withLock } from "@/lib/scope";
import { parseAmount } from "@/lib/tracking";

/** Worth well under and well over what counts as a big arrival. */
const GIFTS: Record<CoinSize, { symbol: string; usd: number }> = {
  // Not in the demo wallet at first, so the alert for new tokens goes off as well.
  few: { symbol: "UNI", usd: 40 },
  many: { symbol: "ETH", usd: 400 },
};

async function sampleWalletOf(userId: string): Promise<string> {
  const wallet = await prisma.wallet.findFirst({
    where: { ...walletsIn({ userId }), sample: { isNot: null } },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  if (!wallet) {
    throw new ApiError(409, "Sync a portfolio with your demo wallet first, so coins can arrive.");
  }
  return wallet.id;
}

/** Change what a demo wallet holds, and sync it like any other. */
async function change(userId: string, walletId: string, to: (before: Holding[]) => Holding[]) {
  await withLock(userId, async (tx) => {
    const { holdings } = await tx.sampleWallet.findUniqueOrThrow({ where: { walletId } });
    await tx.sampleWallet.update({
      where: { walletId },
      data: { holdings: to(holdings as unknown as Holding[]).map((h) => ({ ...h })) },
    });
    // Nobody waits for Ethereum here, so don't wait for the pause between two syncs either.
    await tx.wallet.update({ where: { id: walletId }, data: { syncStartedAt: null } });
  });
  await syncWallet(walletId);
}

/**
 * Let coins arrive in a visitor's demo wallet. From there on it is like any other wallet: the sync
 * finds them, records the arrival and sets off alerts, and the open page announces it.
 */
export async function receiveSampleCoins(userId: string, size: CoinSize): Promise<void> {
  const walletId = await sampleWalletOf(userId);
  const token = demoToken(GIFTS[size].symbol);
  const prices: PriceMap = await getPrices([token.contract]).catch(() => new Map());
  const { usd } = prices.get(token.contract) ?? fallbackPrices().get(token.contract)!;
  const amount = parseAmount((GIFTS[size].usd / usd).toFixed(4), token.decimals);

  await change(userId, walletId, (before) => {
    const held = before.find((h) => h.contract === token.contract)?.balance ?? "0";
    return [
      ...before.filter((h) => h.contract !== token.contract),
      { ...token, balance: (BigInt(held) + BigInt(amount)).toString() },
    ];
  });
}

/** Send half of what is there of one coin, which sets off the alert for coins that leave. */
export async function sendSampleCoins(userId: string): Promise<void> {
  const walletId = await sampleWalletOf(userId);
  const { contract } = demoToken("AAVE");
  await change(userId, walletId, (before) =>
    before.map((h) =>
      h.contract === contract ? { ...h, balance: (BigInt(h.balance) / BigInt(2)).toString() } : h
    )
  );
}
