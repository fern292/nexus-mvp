import type { Bought } from "@/lib/had-bought";

/** Where the prices for a question come from. How much was bought makes no difference to them. */
export const sinceKey = ({ coin, code, day }: Omit<Bought, "amount">) =>
  `/api/market/coins/${encodeURIComponent(coin)}/since?${new URLSearchParams({ day, currency: code })}`;
