import { WATCHED_USER } from "@/lib/demo-week";
import { ApiError } from "@/lib/api-error";
import { formatAmount, formatUsd } from "@/lib/format";
import { readHeldCoins } from "@/lib/held-coins";
import { logError } from "@/lib/log";
import { notify } from "@/lib/notify";
import { getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/scope";
import { SELL_PLAN, type SellPlan } from "@/lib/sell-plan";

export const MAX_STEPS = 50;
const MAX_NUMBER = 1e15;

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && value > 0 && value <= MAX_NUMBER;

export function parseStep({ price, amount }: { price?: unknown; amount?: unknown }) {
  if (!isNumber(price)) throw new ApiError(400, "Enter a price above zero");
  if (!isNumber(amount)) throw new ApiError(400, "Enter how much you want to sell");
  return { price, amount };
}

export async function readSellPlan(userId: string): Promise<SellPlan> {
  const [steps, held] = await Promise.all([
    prisma.sellStep.findMany({
      where: { userId },
      orderBy: [{ price: "asc" }, { id: "asc" }],
      select: {
        id: true,
        contract: true,
        name: true,
        symbol: true,
        price: true,
        amount: true,
        toldAt: true,
      },
    }),
    readHeldCoins(userId),
  ]);
  return { steps: steps.map((s) => ({ ...s, toldAt: s.toldAt?.toISOString() ?? null })), held };
}

export async function addSellStep(
  userId: string,
  input: { contract?: unknown; price?: unknown; amount?: unknown }
) {
  const step = parseStep(input);
  const own = (await readHeldCoins(userId)).find((c) => c.coin.contract === input.contract);
  if (!own) throw new ApiError(400, "Choose a coin you have");
  if (step.price <= own.priceUsd) {
    throw new ApiError(400, "Choose a price above what the coin costs now");
  }
  const { contract, name, symbol } = own.coin;
  await withLock(userId, async (tx) => {
    if ((await tx.sellStep.count({ where: { userId } })) >= MAX_STEPS) {
      throw new ApiError(400, `You can have up to ${MAX_STEPS} steps`);
    }
    await tx.sellStep.create({
      data: { userId, contract, name: name.slice(0, 60), symbol: symbol.slice(0, 30), ...step },
    });
  });
}

/** Tell people whose price was reached, once for each step. Returns how many were told. */
export async function tellSellSteps(): Promise<number> {
  const waiting = await prisma.sellStep.findMany({
    where: { toldAt: null, user: WATCHED_USER },
    orderBy: { price: "asc" },
  });
  if (waiting.length === 0) return 0;
  const prices = await getPrices([...new Set(waiting.map((s) => s.contract))]);
  let told = 0;
  for (const { id, userId, contract, name, symbol, price, amount } of waiting) {
    const now = prices.get(contract)?.usd;
    if (now === undefined || now < price) continue;
    // Only the run that marks it tells about it, even when two overlap.
    const { count } = await prisma.sellStep.updateMany({
      where: { id, toldAt: null },
      data: { toldAt: new Date() },
    });
    if (count === 0) continue;
    try {
      await notify({
        userId,
        path: SELL_PLAN,
        title: `${name} reached ${formatUsd(price)}`,
        message: `Your plan was to sell ${formatAmount(amount)} ${symbol || name} at this price. Folioheron never sells anything by itself.`,
      });
      told++;
    } catch (err) {
      logError("[sell-steps] Telling failed:", err);
      // The next run tries again.
      await prisma.sellStep.updateMany({ where: { id }, data: { toldAt: null } });
    }
  }
  return told;
}
