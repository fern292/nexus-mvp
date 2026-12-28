import { findsEveryToken, peekBalances } from "@/lib/chain";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { walletsIn } from "@/lib/scope";
import { ETHEREUM, NETWORKS } from "@/lib/networks";
import { NATIVE } from "@/lib/tokens";
import { logError } from "@/lib/log";

const CHECK_INTERVAL_MS = 20_000;
/** How often to look for tokens that aren't on the list, which takes a full sync. */
const DISCOVERY_INTERVAL_MS = 10 * 60 * 1000;

/**
 * See whether any synced wallet holds something else than it did, and sync those that do. One
 * small request to each network covers several wallets, so a page in use can ask once a minute.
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
      networks: true,
      assets: { select: { contract: true, balance: true, chainId: true } },
    },
  });
  if (wallets.length === 0) return;

  const looks = await Promise.all(
    NETWORKS.map(async (network) => {
      const watched = [NATIVE, ...network.tokens.map((t) => t.contract)];
      const look = peekBalances(
        wallets.map(({ address, assets }) => {
          const held = assets.filter((a) => a.chainId === network.id).map((a) => a.contract);
          return { address, contracts: [...new Set([...watched, ...held])] };
        }),
        network
      );
      if (network === ETHEREUM) return { network, balances: await look };
      // One network being out of reach is no reason to miss what happens on the others.
      const balances = await look.catch((err) => {
        logError(`[arrivals] ${network.name}:`, err);
        return null;
      });
      return { network, balances };
    })
  );
  for (const { id, address, assets, networks, lastSyncedAt } of wallets) {
    const changed = looks.some(({ network, balances }) => {
      if (!balances) return false;
      if (network !== ETHEREUM && !networks.includes(network.id)) return true;
      const own = assets.filter((a) => a.chainId === network.id);
      const stored = new Map(own.map((a) => [a.contract, a.balance]));
      return [...balances.get(address)!].some(
        ([contract, balance]) => balance !== (stored.get(contract) ?? "0")
      );
    });
    const isDue = findsEveryToken() && lastSyncedAt!.getTime() < Date.now() - DISCOVERY_INTERVAL_MS;
    if (changed || isDue) await syncWallet(id);
  }
}
