import type { ComparisonReport } from "@/lib/compare";

export const INFLATION = "/portfolio/inflation";

export interface InflationAnswer {
  /** Next to what the same dollars had to become to buy as much as before. */
  report: ComparisonReport;
  /** The last month there is a number for, as its first day. */
  month: string;
  /** How much prices rose since the first purchase, in percent. */
  rose: number;
}
