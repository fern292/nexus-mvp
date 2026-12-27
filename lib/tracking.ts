import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { toAmount } from "@/lib/format";
import { MAX_PURCHASES } from "@/lib/purchases";
import { withLock } from "@/lib/scope";
import { MAX_TYPED_TOKENS } from "@/lib/typed-amounts";

export const MAX_PORTFOLIOS = 20;
export const MAX_WALLETS = 20;

type Tx = Prisma.TransactionClient;

export function parsePortfolioName(value: unknown): string {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (!name) throw new ApiError(400, "Give the portfolio a name");
  if (name.length > 40) throw new ApiError(400, "Keep the name to 40 characters");
  return name;
}

/** A number of tokens as the raw integer a contract would store, such as 1.5 USDC as 1500000. */
export function parseAmount(value: unknown, decimals: number): string {
  let text = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) text = text.replace(/,/g, "");
  const match = text.match(/^(\d{0,15})(?:\.(\d*))?$/);
  if (!match || !/\d/.test(text)) throw new ApiError(400, "Enter an amount, like 1.5");
  const fraction = (match[2] ?? "").replace(/0+$/, "");
  if (fraction.length > decimals) {
    throw new ApiError(400, `This token has up to ${decimals} decimals`);
  }
  const raw = BigInt((match[1] || "0") + fraction.padEnd(decimals, "0"));
  if (raw === BigInt(0)) throw new ApiError(400, "Enter an amount above zero");
  return raw.toString();
}

async function checkName(tx: Tx, userId: string, name: string, exceptId?: string) {
  const taken = await tx.portfolio.findFirst({
    where: {
      userId,
      name: { equals: name, mode: "insensitive" },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
  });
  if (taken) throw new ApiError(409, `You already have a portfolio called ${taken.name}`);
}

export function createPortfolio(userId: string, name: string) {
  return withLock(userId, async (tx) => {
    await checkName(tx, userId, name);
    if ((await tx.portfolio.count({ where: { userId } })) >= MAX_PORTFOLIOS) {
      throw new ApiError(400, `You can have up to ${MAX_PORTFOLIOS} portfolios`);
    }
    return tx.portfolio.create({ data: { userId, name } });
  });
}

export function renamePortfolio(userId: string, id: string, name: string) {
  return withLock(userId, async (tx) => {
    await checkName(tx, userId, name, id);
    return tx.portfolio.update({ where: { id }, data: { name } });
  });
}

/** Stop following wallets altogether. */
async function dropWallets(tx: Tx, userId: string, ids: string[]) {
  if (ids.length === 0) return;
  await tx.wallet.deleteMany({ where: { userId, id: { in: ids } } });
}

/** A portfolio whose last wallet left has nothing to sync, so it is kept by hand again. */
const stopEmptySyncs = (tx: Tx, userId: string) =>
  tx.portfolio.updateMany({
    where: { userId, isSynced: true, wallets: { none: {} } },
    data: { isSynced: false },
  });

/** Switch between what the wallets hold and what was typed in. Neither is changed or lost. */
export function setSynced(userId: string, id: string, isSynced: boolean) {
  return withLock(userId, async (tx) => {
    if (isSynced && (await tx.wallet.count({ where: { portfolios: { some: { id } } } })) === 0) {
      throw new ApiError(400, "Add a wallet to sync with first");
    }
    await tx.portfolio.update({ where: { id }, data: { isSynced } });
  });
}

/** Typed-in tokens go with the portfolio, and so do wallets that are in no other one. */
export function deletePortfolio(userId: string, id: string) {
  return withLock(userId, async (tx) => {
    if ((await tx.portfolio.count({ where: { userId } })) <= 1) {
      throw new ApiError(400, "You need at least one portfolio");
    }
    await tx.portfolio.deleteMany({ where: { id, userId } });
    const orphans = await tx.wallet.findMany({
      where: { userId, portfolios: { none: {} } },
      select: { id: true },
    });
    await dropWallets(
      tx,
      userId,
      orphans.map((w) => w.id)
    );
  });
}

/** Sync a portfolio with an address, following it first when it is new. */
export function addWallet(
  userId: string,
  portfolioId: string,
  wallet: { address: string; ensName: string | null; label: string | null },
  ownAddress: string
) {
  return withLock(userId, async (tx) => {
    await tx.portfolio.update({ where: { id: portfolioId }, data: { isSynced: true } });
    const existing = await tx.wallet.findUnique({
      where: { userId_address: { userId, address: wallet.address } },
      include: { portfolios: { select: { id: true } } },
    });
    if (existing) {
      if (existing.portfolios.some((p) => p.id === portfolioId)) {
        throw new ApiError(409, "That wallet is already in this portfolio");
      }
      await tx.wallet.update({
        where: { id: existing.id },
        data: {
          portfolios: { connect: { id: portfolioId } },
          ...(wallet.label ? { label: wallet.label } : {}),
        },
      });
      return { id: existing.id };
    }

    if ((await tx.wallet.count({ where: { userId } })) >= MAX_WALLETS) {
      throw new ApiError(400, `You can follow up to ${MAX_WALLETS} wallets`);
    }
    const { id } = await tx.wallet.create({
      data: {
        ...wallet,
        userId,
        isPrimary: wallet.address === ownAddress,
        portfolios: { connect: { id: portfolioId } },
      },
    });
    return { id };
  });
}

/** Take a wallet out of one portfolio, or out of all of them. In none, it isn't followed. */
export function removeWallet(userId: string, id: string, portfolioId?: string) {
  return withLock(userId, async (tx) => {
    const wallet = await tx.wallet.findFirst({
      where: { id, userId },
      include: { portfolios: { select: { id: true } } },
    });
    if (!wallet || (portfolioId && !wallet.portfolios.some((p) => p.id === portfolioId))) {
      throw new ApiError(404, "Wallet not found");
    }
    if (portfolioId && wallet.portfolios.length > 1) {
      await tx.wallet.update({
        where: { id },
        data: { portfolios: { disconnect: { id: portfolioId } } },
      });
    } else {
      await dropWallets(tx, userId, [id]);
    }
    await stopEmptySyncs(tx, userId);
  });
}

/**
 * Add a token someone typed in, with when it was bought and for how much if they know. Its price
 * is filled in by the next refresh.
 */
export function addTypedToken(
  userId: string,
  portfolioId: string,
  token: { contract: string; symbol: string; name: string; decimals: number },
  balance: string,
  purchase?: { kind: "BUY" | "SELL"; boughtOn: Date; amount: number; paidUsd: number }
) {
  return withLock(userId, async (tx) => {
    const portfolio = await tx.portfolio.findUniqueOrThrow({ where: { id: portfolioId } });
    if (portfolio.isSynced) {
      throw new ApiError(409, "This portfolio shows your wallets. Turn sync off to add tokens.");
    }
    const typed = await tx.asset.findMany({ where: { portfolioId } });
    const { contract, symbol, name, decimals } = token;
    // One that was sold is still there, with nothing in it.
    const existing = typed.find((a) => a.contract === contract);
    if (existing && existing.balance !== "0" && !purchase) {
      throw new ApiError(
        409,
        "You already have that here. Say when you bought these to add them, or change its amount."
      );
    }
    if (!existing && typed.length >= MAX_TYPED_TOKENS) {
      throw new ApiError(400, `A portfolio holds up to ${MAX_TYPED_TOKENS} tokens added by hand`);
    }
    if (purchase) {
      if ((await tx.purchase.count({ where: { userId } })) >= MAX_PURCHASES) {
        throw new ApiError(400, `You can keep up to ${MAX_PURCHASES} purchases and sales`);
      }
      await tx.purchase.create({ data: { userId, contract, portfolioId, ...purchase } });
    }
    if (existing) {
      const sum = (BigInt(existing.balance) + BigInt(balance)).toString();
      const { priceUsd } = existing;
      return tx.asset.update({
        where: { id: existing.id },
        data: {
          balance: sum,
          valueUsd: priceUsd === null ? null : toAmount(sum, existing.decimals) * priceUsd,
          lastUpdated: new Date(),
        },
      });
    }
    return tx.asset.create({
      data: { portfolioId, contract, symbol, name, decimals, balance, chainId: 1 },
    });
  });
}

/** Take a token out. What was written down about buying it stays, but counts there no longer. */
export function removeTypedToken(userId: string, id: string) {
  return withLock(userId, async (tx) => {
    const asset = await tx.asset.findFirst({ where: { id, portfolio: { userId } } });
    if (!asset) return;
    const { contract, portfolioId } = asset;
    await tx.purchase.updateMany({
      where: { userId, contract, portfolioId },
      data: { portfolioId: null },
    });
    await tx.asset.delete({ where: { id } });
  });
}
