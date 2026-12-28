import { expect, it } from "vitest";
import { CURRENCIES, readCurrency } from "@/lib/currency";
import { formatGain, formatUsd, formatUsdShort } from "@/lib/format";

it("writes dollars in another currency", () => {
  const euros = { code: "EUR", perUsd: 0.9 };
  expect(formatUsd(1600, euros)).toBe("€1,440.00");
  expect(formatUsd(0.00002, euros)).toBe("€0.000018");
  expect(formatGain(-10, euros)).toBe("-€9.00");
  expect(formatGain(0.001, euros)).toBe("€0.00");
  expect(formatUsdShort(1e9, "en-US", euros)).toBe("€900.00M");
  expect(formatUsd(null, euros)).toBe("—");
  // Dollars and pesos both write "$", so the code of the country comes with it.
  expect(formatUsd(10, { code: "MXN", perUsd: 20 })).toBe("MX$200.00");
});

it("leaves out cents where there are none, but not all of a tiny price", () => {
  const yen = { code: "JPY", perUsd: 150 };
  expect(formatUsd(1600, yen)).toBe("¥240,000");
  expect(formatUsd(0.0001, yen)).toBe("¥0.015");
});

it("only knows real currencies", () => {
  expect(new Set(CURRENCIES).size).toBe(CURRENCIES.length);
  const names = new Intl.DisplayNames("en", { type: "currency" });
  for (const code of CURRENCIES) expect(names.of(code), code).not.toBe(code);
  expect(readCurrency("EUR")).toBe("EUR");
  expect(readCurrency("<script>")).toBe("USD");
});
