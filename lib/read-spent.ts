import { logError } from "@/lib/log";
import { getPrices } from "@/lib/prices";
import { listTrades } from "@/lib/purchases";
import { workOutSpent } from "@/lib/spent";

/** Everything someone paid with coins or gave away, next to what those coins cost today. */
export async function readSpent(userId: string) {
  const trades = (await listTrades(userId)).filter((t) => t.spentAs);
  const contracts = [...new Set(trades.map((t) => t.coin.contract))];
  // Without prices the list itself is still right.
  const prices =
    contracts.length > 0
      ? await getPrices(contracts).catch((err) => {
          logError("[spent] Prices failed:", err);
          return null;
        })
      : null;
  return workOutSpent(trades, (contract) => prices?.get(contract)?.usd ?? null);
}
export type SpentAnswer = Awaited<ReturnType<typeof readSpent>>;
