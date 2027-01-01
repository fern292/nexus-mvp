import { WATCHED_USER } from "@/lib/demo-week";
import { ApiError } from "@/lib/api-error";
import { nameCoins } from "@/lib/coin-names";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { isLimit, LOAN_WATCH, type SavedLoan, stageOf, WARN_AT, workOutLoan } from "@/lib/loan";
import { logError } from "@/lib/log";
import { notify } from "@/lib/notify";
import { parseContract } from "@/lib/plans";
import { getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/scope";

export const MAX_LOANS = 20;

type Input = Record<"coins" | "amount" | "limit" | "warnAt", unknown>;

export function parseLoan({ coins, amount, limit, warnAt }: Partial<Input>) {
  if (typeof coins !== "number" || !isAmount(coins)) {
    throw new ApiError(400, "Enter how many coins you put up");
  }
  if (typeof amount !== "number" || !isAmount(amount)) {
    throw new ApiError(400, "Enter how much you owe");
  }
  if (typeof limit !== "number" || !isLimit(limit)) {
    throw new ApiError(400, "Enter a percentage from 1 to 100");
  }
  if (typeof warnAt !== "number" || !WARN_AT.includes(warnAt)) {
    throw new ApiError(400, "Choose when to be warned");
  }
  return { coins, amount, limit, warnAt };
}

export async function listLoans(userId: string): Promise<SavedLoan[]> {
  const loans = await prisma.watchedLoan.findMany({
    where: { userId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      contract: true,
      name: true,
      symbol: true,
      coins: true,
      amount: true,
      limit: true,
      warnAt: true,
    },
  });
  if (loans.length === 0) return [];
  // Without prices the loans themselves can still be shown.
  const prices = await getPrices([...new Set(loans.map((l) => l.contract))]).catch((err) => {
    logError("[loans] Prices failed:", err);
    return new Map<string, { usd: number }>();
  });
  return loans.map((l) => ({ ...l, priceUsd: prices.get(l.contract)?.usd ?? null }));
}

export async function addLoan(userId: string, input: Partial<Input> & { contract?: unknown }) {
  const contract = parseContract(input.contract);
  const loan = parseLoan(input);
  const coin = (await nameCoins(userId, [contract])).get(contract);
  if (!coin) throw new ApiError(400, "Choose a coin");
  await withLock(userId, async (tx) => {
    if ((await tx.watchedLoan.count({ where: { userId } })) >= MAX_LOANS) {
      throw new ApiError(400, `You can have up to ${MAX_LOANS} loans`);
    }
    const [name, symbol] = [coin.name.slice(0, 60), coin.symbol.slice(0, 30)];
    await tx.watchedLoan.create({ data: { userId, contract, name, symbol, ...loan } });
  });
}

/** After paying some back or adding coins. Warnings start over. */
export async function changeLoan(userId: string, id: string, input: Partial<Input>) {
  const { count } = await prisma.watchedLoan.updateMany({
    where: { id, userId },
    data: { ...parseLoan(input), stage: 0 },
  });
  if (count === 0) throw new ApiError(404, "This loan isn't there anymore");
}

/** Warn people whose lender could soon sell their coins. Returns how many warnings went out. */
export async function warnAboutLoans(): Promise<number> {
  const loans = await prisma.watchedLoan.findMany({ where: { user: WATCHED_USER } });
  if (loans.length === 0) return 0;
  const prices = await getPrices([...new Set(loans.map((l) => l.contract))]);
  let told = 0;
  for (const { id, userId, contract, name, stage, warnAt, ...loan } of loans) {
    const price = prices.get(contract)?.usd;
    if (!price) continue;
    const { room, soldAt } = workOutLoan({ ...loan, price });
    const next = stageOf(room, warnAt, stage);
    if (next === stage) continue;
    // Only the run that moves it on tells about it, even when two overlap.
    const { count } = await prisma.watchedLoan.updateMany({
      where: { id, stage },
      data: { stage: next },
    });
    if (count === 0 || next < stage) continue;
    try {
      await notify({
        userId,
        path: LOAN_WATCH,
        title:
          next === 2
            ? `Your lender can sell your ${name} now`
            : `Your ${name} loan is getting close`,
        message:
          next === 2
            ? `${name} is at ${formatUsd(price)}. By what you saved, the lender sells at ${formatUsd(soldAt)}. Check with your lender right away.`
            : `If ${name} falls another ${Math.max(1, Math.round(room))}%, to ${formatUsd(soldAt)}, the lender sells your coins. Paying some back or adding coins gives you more room.`,
      });
      told++;
    } catch (err) {
      logError("[loans] Warning failed:", err);
      // The next run tries again.
      await prisma.watchedLoan.updateMany({ where: { id, stage: next }, data: { stage } });
    }
  }
  return told;
}
