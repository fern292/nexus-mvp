import { expect, it } from "vitest";
import { measurePosition } from "@/lib/position";

const bought = (amount: number, paidUsd: number) => ({
  id: String(amount),
  boughtOn: "2025-01-01",
  amount,
  paidUsd,
});

it("compares what coins are worth with what they cost", () => {
  expect(measurePosition([bought(1, 100), bought(3, 500)], 4, 200)).toEqual({
    averageUsd: 150,
    costUsd: 600,
    unexplained: 0,
    gainUsd: 200,
    gainPercent: expect.closeTo(33.33, 2),
  });
});

it("counts what is left after a sale at the average price", () => {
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
