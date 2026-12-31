import { addUpEarned, type Earned } from "@/lib/earned";
import { logError } from "@/lib/log";
import { compareSold, type NeverSold } from "@/lib/never-sold";
import { getPrices } from "@/lib/prices";
import { listTrades, type Trade } from "@/lib/purchases";

/** Some of someone's trades, and what one of each coin costs now. */
async function readPriced(userId: string, isWanted: (trade: Trade) => boolean) {
  const trades = (await listTrades(userId)).filter(isWanted);
  const contracts = [...new Set(trades.map((t) => t.coin.contract))];
  // Without prices the list itself is still right.
  const prices =
    contracts.length > 0
      ? await getPrices(contracts).catch((err) => {
          logError("[past trades] Prices failed:", err);
          return null;
        })
      : null;
  return { trades, priceOf: (contract: string) => prices?.get(contract)?.usd ?? null };
}

/** What someone sold for money or another coin, had they kept it. What they paid with isn't in it. */
export async function readNeverSold(userId: string): Promise<NeverSold> {
  const { trades, priceOf } = await readPriced(userId, (t) => t.kind === "SELL" && !t.spentAs);
  return compareSold(
    trades.map(({ id, coin, boughtOn, amount, paidUsd }) => ({
      ...{ id, coin, day: boughtOn, amount, receivedUsd: paidUsd },
    })),
    priceOf
  );
}

/** What came in as rewards and staking. */
export async function readEarned(userId: string): Promise<Earned> {
  const { trades, priceOf } = await readPriced(userId, (t) => Boolean(t.isReward));
  return addUpEarned(
    trades.map(({ coin, boughtOn, amount, paidUsd }) => ({
      ...{ coin, day: boughtOn, amount, usd: paidUsd },
    })),
    priceOf,
    new Date().toISOString().slice(0, 10)
  );
}
