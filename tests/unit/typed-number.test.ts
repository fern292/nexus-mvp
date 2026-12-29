import { expect, it } from "vitest";
import { readNumber } from "@/lib/typed-number";

it("reads numbers the way people write them", () => {
  const cases: Array<[unknown, number]> = [
    ["250", 250],
    [250.5, 250.5],
    ["$1,234.50", 1234.5],
    ["1.234,50 €", 1234.5],
    ["250,50", 250.5],
    ["0,123", 0.123],
    ["1,234", 1234],
    ["1.234", 1.234],
    ["1.234.567", 1234567],
    [".5", 0.5],
  ];
  for (const [typed, number] of cases) expect(readNumber(typed), String(typed)).toBe(number);
  for (const typed of ["", "a lot", "-5", "1,2,3", "1e5", null, undefined, {}]) {
    expect(readNumber(typed), String(typed)).toBeNaN();
  }
});
