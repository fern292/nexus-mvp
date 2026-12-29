import type { Tr } from "@/lib/language";
import type { Purchase } from "@/lib/position";

/**
 * What a purchase or sale was for. In the currency someone reads in, it is what they typed.
 * Otherwise it is turned into theirs at today's rate, like everything else.
 */
export function paidText(
  tr: Tr,
  trade: Pick<Purchase, "paidUsd" | "paid" | "currency">,
  parts = 1
) {
  const { paidUsd, paid, currency } = trade;
  return currency && currency === tr.currency.code && typeof paid === "number"
    ? tr.dollars(paid / parts, currency)
    : tr.usd(paidUsd / parts);
}
