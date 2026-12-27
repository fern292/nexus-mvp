import { expect, it } from "vitest";
import { measurePosition } from "@/lib/position";

const bought = (amount: number, paidUsd: number, boughtOn = "2025-01-01") => ({
  id: `buy ${amount}`,
  kind: "BUY" as const,
  boughtOn,
  amount,
  paidUsd,
});

const sold = (amount: number, paidUsd: number, boughtOn = "2025-02-01") => ({
  ...bought(amount, paidUsd, boughtOn),
  id: `sell ${amount}`,
  kind: "SELL" as const,
});

it("compares what coins are worth with what they cost", () => {
  expect(measurePosition([bought(1, 100), bought(3, 500)], 4, 200)).toMatchObject({
    averageUsd: 150,
    costUsd: 600,
    unexplained: 0,
    gainUsd: 200,
    gainPercent: expect.closeTo(33.33, 2),
    takenUsd: null,
  });
});

it("counts what is left at the average price when coins are gone", () => {
  expect(measurePosition([bought(4, 400)], 1, 50)).toMatchObject({
    costUsd: 100,
    gainUsd: -50,
    gainPercent: -50,
    unexplained: 0,
  });
});

it("leaves out coins whose cost nobody knows", () => {
  expect(measurePosition([bought(2, 20)], 5, 20)).toMatchObject({
    costUsd: 20,
    gainUsd: 20,
    unexplained: 3,
  });
  expect(measurePosition([bought(0.1, 1), bought(0.2, 1)], 0.3, 1)?.unexplained).toBe(0);
});

it("says nothing it can't know", () => {
  expect(measurePosition([], 5, 20)).toBeNull();
  expect(measurePosition([bought(1, 5)], 1, null)).toMatchObject({
    gainUsd: null,
    gainPercent: null,
  });
  expect(measurePosition([bought(1, 0)], 1, 9)).toMatchObject({ gainUsd: 9, gainPercent: null });
});

it("counts what a sale made against the average price at that time", () => {
  const position = measurePosition(
    [bought(5, 500, "2025-03-01"), sold(5, 200), bought(10, 100)],
    10,
    60
  )!;
  // Five of the first ten, at $10 each. Later purchases don't change that.
  expect(position.sales.get("sell 5")).toBe(150);
  expect(position).toMatchObject({ takenUsd: 150, averageUsd: 55, costUsd: 550, gainUsd: 50 });
});

it("handles a sale of everything, on the same day, or of coins nobody bought", () => {
  const gone = measurePosition([sold(0.3, 9, "2025-01-01"), bought(0.1, 1), bought(0.2, 2)], 0, 5);
  expect(gone).toMatchObject({ averageUsd: null, gainUsd: null, unexplainedSales: 0 });
  expect(gone?.takenUsd).toBeCloseTo(6);
  expect(measurePosition([bought(1, 10), sold(4, 80)], 0, 5)).toMatchObject({
    takenUsd: 10,
    unexplainedSales: 3,
  });
  expect(measurePosition([sold(4, 80)], 2, 5)).toMatchObject({ takenUsd: null, unexplained: 2 });
});
