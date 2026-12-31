import { comparePortfolio } from "@/lib/compare-portfolio";
import { getShopPrices } from "@/lib/index-prices";
import type { InflationAnswer } from "@/lib/inflation";

/** Whether someone's coins grew faster than prices. Null when no purchase is written down. */
export async function readInflation(userId: string): Promise<InflationAnswer | null> {
  const report = await comparePortfolio(userId, "inflation");
  if (!report) return null;
  // Asked for a moment ago, and kept since.
  const shops = await getShopPrices();
  const before = shops.on(report.since) ?? shops.now;
  return { report, month: shops.month, rose: (shops.now / before - 1) * 100 };
}
