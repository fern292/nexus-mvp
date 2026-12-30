import type { LotMethod } from "@/lib/tax-report";

/** How to say what a country makes of the time coins were kept. {0} is a gain or an amount. */
export const AGE_WORDS: Record<LotMethod | "first", { short: string; long: string; next: string }> =
  {
    first: {
      short: "Short-term {0}",
      long: "Long-term {0}",
      next: "{0} {1} become long-term on {2}",
    },
    germany: {
      short: "Kept up to a year {0}",
      long: "Tax-free {0}",
      next: "{0} {1} become tax-free on {2}",
    },
    australia: {
      short: "Under 12 months {0}",
      long: "12 months or more {0}",
      next: "{0} {1} get the discount from {2}",
    },
    portugal: {
      short: "Under 365 days {0}",
      long: "Tax-free {0}",
      next: "{0} {1} become tax-free on {2}",
    },
    // Spain doesn't look at how long, so the other two are never said.
    spain: { short: "Gain or loss {0}", long: "", next: "" },
  };
