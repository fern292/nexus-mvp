import { expect, it } from "vitest";
import { coverAmounts } from "@/lib/hidden";
import { makeTr } from "@/lib/language";

it("covers amounts, but not prices, percentages or missing ones", () => {
  const tr = makeTr("en", null, undefined, true);
  expect([tr.usd(5), tr.gain(-3), tr.dollars(1e6), tr.amount(0), tr.balance("5", 0)]).toEqual(
    Array(5).fill("••••")
  );
  expect(tr.usd(null)).toBe("—");
  expect(tr.price(5)).toBe("$5.00");
  expect(tr.usdShort(5e9)).toBe("$5.00B");
  expect(makeTr("en", null).usd(5)).toBe("$5.00");
});

it("covers amounts in finished texts", () => {
  expect(coverAmounts("Your coins are worth $1,000.50, and your goal was $900.00.")).toBe(
    "Your coins are worth ••••, and your goal was ••••."
  );
  expect(coverAmounts("2.5 ETH and 1,200 LINK on Base arrived")).toBe(
    "•••• ETH and •••• LINK on Base arrived"
  );
  expect(coverAmounts("Up most: ETH +3.20%. 2 coins drifted")).toBe(
    "Up most: ETH +3.20%. 2 coins drifted"
  );
});
