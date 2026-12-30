import { nameCoins } from "@/lib/coin-names";
import { placeOf } from "@/lib/coin-wallets";
import { MIN_USD, type SheetPlace } from "@/lib/family-sheet";
import { toAmount } from "@/lib/format";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";

/** Everything someone has by where it is, the most valuable place first. */
export async function readSheet(userId: string): Promise<SheetPlace[]> {
  await refreshPrices(userId);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId }), { balance: { not: "0" } }] },
    select: {
      contract: true,
      balance: true,
      decimals: true,
      priceUsd: true,
      wallet: { select: { id: true, address: true, label: true, ensName: true } },
      portfolio: { select: { id: true, name: true } },
    },
  });
  const names = await nameCoins(userId, [...new Set(assets.map((a) => a.contract))]);
  const byPlace = Map.groupBy(assets, (a) => (a.wallet ?? a.portfolio)!.id);
  return [...byPlace]
    .map(([id, own]): SheetPlace => {
      const { wallet, portfolio } = own[0];
      // A coin can be there more than once: on several networks, or lent out.
      const coins = [...Map.groupBy(own, (a) => a.contract)].map(([contract, parts]) => {
        const amount = parts.reduce((sum, a) => sum + toAmount(a.balance, a.decimals), 0);
        const price = parts.find((a) => a.priceUsd !== null)?.priceUsd ?? null;
        return {
          coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
          amount,
          valueUsd: price === null ? null : amount * price,
        };
      });
      // What is owed counts below zero, and matters just as much.
      const isWorthIt = (usd: number | null) =>
        usd === null ? wallet === null : Math.abs(usd) >= MIN_USD;
      const shown = coins.filter((c) => isWorthIt(c.valueUsd));
      return {
        id,
        name: wallet ? (wallet.label ?? wallet.ensName) : portfolio!.name,
        address: wallet?.address ?? null,
        network: wallet ? (placeOf(wallet.address)?.name ?? null) : null,
        totalUsd: coins.reduce((sum, c) => sum + (c.valueUsd ?? 0), 0),
        coins: shown.sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0)),
        smaller: coins.length - shown.length,
      };
    })
    .sort((a, b) => b.totalUsd - a.totalUsd);
}
