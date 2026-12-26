import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/**
 * What a request looks at: one portfolio, or everything the account tracks.
 *
 * A synced portfolio counts what its wallets hold, and one kept by hand counts what was typed in.
 * The other side stays stored but counts nowhere, so amounts typed in by hand and a wallet's real
 * ones never mix. A wallet is stored once however many portfolios it is in, so the total for
 * everything never counts it twice.
 */
export interface Scope {
  userId: string;
  portfolioId?: string;
}

const portfoliosIn = ({ userId, portfolioId }: Scope): Prisma.PortfolioWhereInput => ({
  userId,
  ...(portfolioId ? { id: portfolioId } : {}),
});

export const walletsIn = (scope: Scope): Prisma.WalletWhereInput => ({
  userId: scope.userId,
  portfolios: { some: { ...portfoliosIn(scope), isSynced: true } },
});

export const assetsIn = (scope: Scope): Prisma.AssetWhereInput => ({
  OR: [{ wallet: walletsIn(scope) }, { portfolio: { ...portfoliosIn(scope), isSynced: false } }],
});

export async function findPortfolio(userId: string, id: string) {
  const portfolio = await prisma.portfolio.findFirst({ where: { id, userId } });
  if (!portfolio) throw new ApiError(404, "Portfolio not found");
  return portfolio;
}

/** The scope named by `?portfolioId=`, after checking that the portfolio is the user's own. */
export async function readScope(userId: string, params: URLSearchParams): Promise<Scope> {
  const portfolioId = params.get("portfolioId");
  if (!portfolioId) return { userId };
  await findPortfolio(userId, portfolioId);
  return { userId, portfolioId };
}

/** Do one thing at a time per account, so limits and "is this the last one?" checks hold. */
export function withLock<T>(
  userId: string,
  work: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
      return work(tx);
    },
    { maxWait: 10_000, timeout: 15_000 }
  );
}
