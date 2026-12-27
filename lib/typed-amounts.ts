import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { nameCoins } from "@/lib/coin-names";
import { formatAmount, toAmount } from "@/lib/format";
import { listedTokens } from "@/lib/token-search";

type Tx = Prisma.TransactionClient;
/** Enough for the file of someone who tried a lot of coins. */
export const MAX_TYPED_TOKENS = 200;
/** What an amount is kept with when nobody says how finely the coin can be split. */
const DECIMALS = 18;

/** A trade that counts in a portfolio kept by hand. */
export interface Counted {
  contract: string;
  portfolioId: string | null;
  kind: "BUY" | "SELL";
  amount: number;
}

/** An amount in the smallest units of a coin. */
export function toUnits(amount: number, decimals: number): bigint {
  // Fifteen digits are what a number holds for certain. The rest would be noise.
  const [whole, fraction = ""] = Number(amount.toPrecision(15))
    .toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 20 })
    .split(".");
  return BigInt(whole + fraction.slice(0, decimals).padEnd(decimals, "0"));
}

export async function findTypedPortfolio(tx: Tx, userId: string, id: string) {
  const portfolio = await tx.portfolio.findFirst({ where: { id, userId } });
  if (!portfolio) throw new ApiError(404, "Portfolio not found");
  if (portfolio.isSynced) {
    throw new ApiError(
      409,
      `${portfolio.name} shows what your wallets hold. Choose a portfolio you keep by hand.`
    );
  }
  return portfolio;
}

/**
 * Change how much of each coin there is in portfolios kept by hand, after trades were added
 * (`added`) and taken away (`removed`). A changed trade is one of each.
 *
 * `strict` refuses to sell more than there is. Without it such a coin ends at zero, for a whole
 * file of trades that can have gaps in it. Returns the coins that did.
 */
export async function applyTrades(
  tx: Tx,
  userId: string,
  {
    added = [],
    removed = [],
    strict = true,
  }: { added?: Counted[]; removed?: Counted[]; strict?: boolean }
): Promise<string[]> {
  const changes = new Map<string, { portfolioId: string; contract: string; trades: Counted[] }>();
  const collect = (trades: Counted[], isUndone: boolean) => {
    for (const { contract, portfolioId, kind, amount } of trades) {
      if (!portfolioId) continue;
      const key = `${portfolioId}|${contract}`;
      const change = changes.get(key) ?? { portfolioId, contract, trades: [] };
      // Undoing a purchase takes the same away as a sale does.
      const isBuy = (kind === "BUY") !== isUndone;
      change.trades.push({ contract, portfolioId, kind: isBuy ? "BUY" : "SELL", amount });
      changes.set(key, change);
    }
  };
  collect(added, false);
  collect(removed, true);
  if (changes.size === 0) return [];

  const where = {
    portfolio: { userId },
    portfolioId: { in: [...new Set([...changes.values()].map((c) => c.portfolioId))] },
  };
  const assets = new Map(
    (await tx.asset.findMany({ where })).map((a) => [`${a.portfolioId}|${a.contract}`, a])
  );
  const counts = new Map<string, number>();
  for (const { portfolioId } of assets.values()) {
    counts.set(portfolioId!, (counts.get(portfolioId!) ?? 0) + 1);
  }
  const missing = [...changes].filter(([key]) => !assets.has(key)).map(([, c]) => c.contract);
  const [names, decimals] =
    missing.length > 0
      ? [
          await nameCoins(userId, missing),
          new Map((await listedTokens()).map((t) => [t.contract, t.decimals])),
        ]
      : [new Map(), new Map<string, number>()];

  const oversold: string[] = [];
  const now = new Date();
  for (const [key, { portfolioId, contract, trades }] of changes) {
    const asset = assets.get(key);
    const places = asset?.decimals ?? decimals.get(contract) ?? DECIMALS;
    const before = BigInt(asset?.balance ?? 0);
    let after = before;
    for (const { kind, amount } of trades) {
      const units = toUnits(amount, places);
      after += kind === "BUY" ? units : -units;
    }
    if (after < BigInt(0)) {
      // Adding up typed numbers can leave a speck of difference.
      const isSpeck = -after * BigInt(1_000_000) <= before;
      if (strict && !isSpeck) {
        const symbol = asset?.symbol ?? names.get(contract)?.symbol ?? "";
        throw new ApiError(
          400,
          before === BigInt(0)
            ? `There is no ${symbol} left in that portfolio to take out`
            : `There is only ${formatAmount(toAmount(String(before), places))} ${symbol} in that portfolio, so more than that can't go out`
        );
      }
      if (!isSpeck) oversold.push(contract);
      after = BigInt(0);
    }
    const balance = after.toString();
    if (asset) {
      if (after === before) continue;
      await tx.asset.update({
        where: { id: asset.id },
        data: {
          balance,
          lastUpdated: now,
          valueUsd: asset.priceUsd === null ? null : toAmount(balance, places) * asset.priceUsd,
        },
      });
    } else if (after > BigInt(0)) {
      const count = (counts.get(portfolioId) ?? 0) + 1;
      if (count > MAX_TYPED_TOKENS) {
        throw new ApiError(400, `A portfolio holds up to ${MAX_TYPED_TOKENS} tokens added by hand`);
      }
      counts.set(portfolioId, count);
      const coin = names.get(contract);
      if (!coin) throw new ApiError(400, "Pick a token from the search");
      const { symbol, name } = coin;
      await tx.asset.create({
        data: { portfolioId, contract, symbol, name, decimals: places, balance, chainId: 1 },
      });
    }
  }
  return oversold;
}
