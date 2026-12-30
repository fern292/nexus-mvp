import { randomBytes } from "node:crypto";
import { ApiError } from "@/lib/api-error";
import { addUpGains, readGains } from "@/lib/gains";
import { groupCoins } from "@/lib/group-coins";
import { marketCoins } from "@/lib/market-data";
import { owedCoin } from "@/lib/networks";
import { addUp, refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn, type Scope, withLock } from "@/lib/scope";

const KEY_BYTES = 24;
const KEY = /^[\w-]{32}$/;
const MAX_COINS = 50;

/** What the owner of a link knows about it. */
export interface Share {
  key: string;
  showsGain: boolean;
}

/** What anyone with the link gets to see. There is no place in it for an amount, wallet or name. */
export interface SharedPortfolio {
  coins: Array<{
    /** Its page on the market, when it has one. */
    id: string | null;
    contract: string;
    name: string;
    symbol: string;
    /** Whole, as exact ones could be matched with a wallet, whose contents are public. */
    percent: number;
    change24h: number | null;
  }>;
  /** Of all coins too small to be named. */
  restPercent: number;
  change24hPercent: number;
  /** Since the coins were bought. Null when that isn't shared or known. */
  gainPercent: number | null;
  isDemo: boolean;
}

const pick = (share: { linkKey: string; showsGain: boolean } | null): Share | null =>
  share && { key: share.linkKey, showsGain: share.showsGain };

const whereOf = ({ userId, portfolioId }: Scope) => ({ userId, portfolioId: portfolioId ?? null });

export const readShare = async (scope: Scope): Promise<Share | null> =>
  pick(await prisma.portfolioShare.findFirst({ where: whereOf(scope) }));

/** Turn the link on, or change what it shows. A link that is there stays the same. */
export const share = (scope: Scope, showsGain: boolean): Promise<Share> =>
  withLock(scope.userId, async (tx) => {
    const where = whereOf(scope);
    const old = await tx.portfolioShare.findFirst({ where });
    const made = old
      ? await tx.portfolioShare.update({ where: { id: old.id }, data: { showsGain } })
      : await tx.portfolioShare.create({
          data: { ...where, showsGain, linkKey: randomBytes(KEY_BYTES).toString("base64url") },
        });
    return pick(made)!;
  });

export const stopSharing = (scope: Scope) =>
  prisma.portfolioShare.deleteMany({ where: whereOf(scope) });

const round = (percent: number) => Math.round(percent * 10) / 10;

/** What a link shows right now. */
export async function openShare(key: unknown): Promise<SharedPortfolio> {
  const found =
    typeof key === "string" && KEY.test(key)
      ? await prisma.portfolioShare.findUnique({
          where: { linkKey: key },
          include: { user: { select: { isDemo: true } } },
        })
      : null;
  // The same for a link that never was, so nobody learns which ones there were.
  if (!found) throw new ApiError(404, "This link was turned off, or part of it is missing.");
  const { userId, portfolioId, showsGain } = found;
  await refreshPrices(userId);
  const scope = { userId, portfolioId: portfolioId ?? undefined };
  const [assets, gains, market] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn(scope)], balance: { not: "0" } },
      orderBy: { id: "asc" },
    }),
    showsGain ? readGains(userId) : null,
    marketCoins(),
  ]);
  const ids = new Map(market.filter((c) => c.isTop).map((c) => [c.contract, c.id]));
  // What someone borrowed is theirs to know.
  const owned = groupCoins(assets.filter((a) => !owedCoin(a.contract)))
    .flatMap((coin) => (coin.valueUsd && coin.valueUsd > 0 ? { ...coin, usd: coin.valueUsd } : []))
    .sort((a, b) => b.usd - a.usd);
  const total = owned.reduce((sum, coin) => sum + coin.usd, 0);
  const coins = owned
    .map((coin) => ({ coin, percent: Math.round((coin.usd / total) * 100) }))
    .filter(({ percent }) => percent >= 1)
    .slice(0, MAX_COINS);
  const named = coins.reduce((sum, { coin }) => sum + coin.usd, 0);
  const gain = gains && addUpGains(assets, gains.gainOf);
  return {
    coins: coins.map(({ coin, percent }) => ({
      id: ids.get(coin.contract) ?? null,
      contract: coin.contract,
      name: coin.name ?? coin.symbol ?? "?",
      symbol: coin.symbol ?? "",
      percent,
      change24h: coin.change24h,
    })),
    restPercent: total > 0 ? Math.round((1 - named / total) * 100) : 0,
    change24hPercent: round(addUp(owned).change24hPercent),
    gainPercent: gain?.gainPercent == null ? null : round(gain.gainPercent),
    isDemo: found.user.isDemo,
  };
}
