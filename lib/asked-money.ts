import { cookies } from "next/headers";
import { moneyAmounts } from "@/lib/convert";
import { CURRENCY_COOKIE, readCurrency } from "@/lib/currency";
import { listRates } from "@/lib/exchange-rates";

/** The amount and currency an address asks about. Without them, about $100 in the visitor's own. */
export async function completeMoney(asked: { amount?: number; code?: string }) {
  const code = asked.code ?? readCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  if (asked.amount) return { code, amount: asked.amount };
  const perUsd = (await listRates().catch(() => null))?.[code] ?? 1;
  return { code, amount: moneyAmounts({ code, perUsd })[3] };
}
