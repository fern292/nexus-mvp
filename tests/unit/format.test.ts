import { describe, expect, it } from "vitest";
import { formatBalance, formatPercent, formatUsd, toAmount } from "@/lib/format";

describe("toAmount", () => {
  it("keeps the part after the decimal point", () => {
    expect(toAmount("1500000000000000000", 18)).toBe(1.5);
    expect(toAmount("1", 6)).toBe(0.000001);
    expect(toAmount("42", 0)).toBe(42);
  });

  it("reads anything that isn't a whole number as zero", () => {
    expect(toAmount("", 18)).toBe(0);
    expect(toAmount("-5", 18)).toBe(0);
  });
});

describe("formatting", () => {
  it("shows balances at a readable precision", () => {
    expect(formatBalance("3482000000000000000", 18)).toBe("3.482");
    expect(formatBalance("48250000000000000000000", 18)).toBe("48,250");
    expect(formatBalance("2500000000000", 6)).toBe("2.5M");
    expect(formatBalance("1", 18)).toBe("<0.000001");
    expect(formatBalance("0", 18)).toBe("0");
  });

  it("doesn't round small prices to $0.00", () => {
    expect(formatUsd(0.0000038935)).toBe("$0.000003894");
    expect(formatUsd(0.0154)).toBe("$0.0154");
    expect(formatUsd(1580.336)).toBe("$1,580.34");
    expect(formatUsd(null)).toBe("—");
  });

  it("puts a sign on changes", () => {
    expect(formatPercent(2.4)).toBe("+2.40%");
    expect(formatPercent(-12.55)).toBe("-12.55%");
    expect(formatPercent(-0.001)).toBe("0.00%");
  });
});
