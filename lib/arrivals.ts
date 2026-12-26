import { findsEveryToken, peekBalances } from "@/lib/chain";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { walletsIn } from "@/lib/scope";
import { KNOWN_TOKENS, NATIVE } from "@/lib/tokens";

const CHECK_INTERVAL_MS = 20_000;
/** How often to look for tokens that aren't on the list, which takes a full sync. */
const DISCOVERY_INTERVAL_MS = 10 * 60 * 1000;
const WATCHED = [NATIVE, ...KNOWN_TOKENS.map((t) => t.contract)];

/**
 * See whether any synced wallet holds something else than it did, and sync those that do. One
 * small request to Ethereum covers several wallets, so an open page can ask twice a minute.
 */
export async function checkForArrivals(userId: string): Promise<void> {
  const claim = await prisma.user.updateMany({
    where: {
      id: userId,
      OR: [
        { arrivalsCheckedAt: null },
        { arrivalsCheckedAt: { lt: new Date(Date.now() - CHECK_INTERVAL_MS) } },
      ],
    },
    data: { arrivalsCheckedAt: new Date() },
  });
  if (claim.count === 0) return;

  const { isDemo } = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const wallets = await prisma.wallet.findMany({
    where: {
      ...walletsIn({ userId }),
      lastSyncedAt: { not: null },
      // Ethereum knows nothing about a demo wallet. What arrives there is recorded on the spot.
      ...(isDemo ? { sample: null } : {}),
    },
    select: {
      id: true,
      address: true,
      lastSyncedAt: true,
      assets: { select: { contract: true, balance: true } },
    },
  });
  if (wallets.length === 0) return;

  const balances = await peekBalances(
    wallets.map(({ address, assets }) => ({
      address,
      contracts: [...new Set([...WATCHED, ...assets.map((a) => a.contract)])],
    }))
  );
  for (const { id, address, assets, lastSyncedAt } of wallets) {
    const stored = new Map(assets.map((a) => [a.contract, a.balance]));
    const changed = [...balances.get(address)!].some(
      ([contract, balance]) => balance !== (stored.get(contract) ?? "0")
    );
    const isDue = findsEveryToken() && lastSyncedAt!.getTime() < Date.now() - DISCOVERY_INTERVAL_MS;
    if (changed || isDue) await syncWallet(id);
  }
}
