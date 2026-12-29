"use client";

import { useQuery } from "@tanstack/react-query";
import { useTr } from "@/components/Language";
import { Notice } from "@/components/ui";
import { findBuyBacks } from "@/lib/buy-back";
import { api, type Trade } from "@/lib/client-api";
import type { Purchase } from "@/lib/position";
import { useTaxMethod } from "@/lib/use-tax-method";

const PATH = "/api/purchases";

/** Said while someone writes down a purchase and a sale at a loss that are close together. */
export function BuyBackNote({
  contract,
  trade,
  replaces,
}: {
  contract: string;
  /** What the form says so far. */
  trade: Omit<Purchase, "id">;
  /** The one being changed, if any. */
  replaces?: string;
}) {
  const tr = useTr();
  const [method] = useTaxMethod();
  const { data } = useQuery({
    queryKey: [PATH],
    queryFn: () => api<{ data: Trade[] }>(PATH),
  });
  const others = (data?.data ?? []).filter(
    (t) => t.coin.contract === contract && t.id !== replaces
  );
  const day = trade.boughtOn;
  const isSale = trade.kind === "SELL";
  const found = findBuyBacks([...others, { ...trade, id: "new" }], method).filter((b) =>
    isSale ? b.soldOn === day : b.boughtOn.includes(day)
  );
  if (found.length === 0) return null;
  const days = isSale ? found.flatMap((b) => b.boughtOn) : found.map((b) => b.soldOn);
  return (
    <Notice tone="warning">
      {tr(
        isSale
          ? "This sale is at a loss, and you bought the same coin within 30 days of it: {0}."
          : "You sold this coin at a loss within 30 days of this purchase: {0}.",
        tr.list(days.map((d) => tr.day(d)))
      )}{" "}
      {tr(
        "Canada doesn't count such a loss right away. The United States still did in December 2026, but a bill in Congress would change that for sales after September 14, 2026."
      )}
    </Notice>
  );
}
