import type { MonthlyFee } from "@/lib/fees";

export interface FeeTotal {
  name: string;
  usd: number;
  count: number;
}

/** Fees added up by month or by network. */
export function addUpFees(fees: MonthlyFee[], by: "month" | "network"): FeeTotal[] {
  const totals = new Map<string, FeeTotal>();
  for (const fee of fees) {
    const total = totals.get(fee[by]) ?? { name: fee[by], usd: 0, count: 0 };
    total.usd += fee.usd;
    total.count += fee.count;
    totals.set(fee[by], total);
  }
  return [...totals.values()].sort((a, b) =>
    by === "month" ? b.name.localeCompare(a.name) : b.usd - a.usd
  );
}
