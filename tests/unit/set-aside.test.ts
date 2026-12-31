import { describe, expect, it } from "vitest";
import { readOwnRates, USUAL_RATES, workOutSetAside } from "@/lib/set-aside";
import type { SoldLot, TaxMethod } from "@/lib/tax-report";

const lot = (gainUsd: number | null, rest: Partial<SoldLot<{ contract: string }>> = {}) =>
  ({
    coin: { contract: "a" },
    amount: 1,
    boughtOn: "2026-01-01",
    soldOn: "2026-05-01",
    receivedUsd: 1_000_000,
    costUsd: gainUsd === null ? null : 1_000_000 - gainUsd,
    gainUsd,
    isLong: gainUsd === null ? null : false,
    ...rest,
  }) as SoldLot<{ contract: string }>;
const work = (
  method: TaxMethod,
  lots: ReturnType<typeof lot>[],
  rewards: number[] = [],
  rates = USUAL_RATES[method]
) => workOutSetAside(method, { year: 2026, lots, rewards: rewards.map((usd) => ({ usd })) }, rates);

describe("workOutSetAside", () => {
  it("takes the US rates by how long coins were kept, with losses off the other kind", () => {
    const long = { isLong: true, soldOn: "2026-06-01" };
    expect(work("first", [lot(1000), lot(2000, long)], [100])).toMatchObject({
      tax: 1000 * 0.24 + 2000 * 0.15 + 24,
      parts: [{ kind: "short" }, { kind: "long" }, { kind: "rewards" }],
    });
    expect(work("first", [lot(-500), lot(2000, long)]).tax).toBe(1500 * 0.15);
    expect(work("first", [lot(500), lot(-2000, long)])).toMatchObject({ tax: 0, parts: [] });
  });

  it("knows what is free in each country", () => {
    expect(work("average", [lot(1000)]).tax).toBe(150);
    expect(work("uk", [lot(3000)]).tax).toBe(0);
    expect(work("uk", [lot(4000)]).tax).toBe(240);
    expect(work("germany", [lot(999)], [255]).tax).toBe(0);
    expect(work("germany", [lot(1000)], [256]).tax).toBe(439.6);
    expect(work("australia", [lot(1000, { isLong: true })]).tax).toBe(160);
    expect(work("portugal", [lot(1000)], [500]).tax).toBe(280);
    expect(work("france", [lot(1000)]).tax).toBe(314);
    expect(work("france", [lot(100, { receivedUsd: 305 })]).tax).toBe(0);
    expect(work("brazil", [lot(1000)], [500]).tax).toBe(150);
    expect(work("brazil", [lot(1000, { receivedUsd: 35_000 })]).tax).toBe(0);
  });

  it("goes up the Spanish steps with gains and rewards together", () => {
    const { tax, parts } = work("spain", [lot(5000)], [3000]);
    // 6,000 at 19% and 2,000 at 21%.
    expect(tax).toBe(1560);
    expect(parts.map((p) => p.rate)).toEqual([19.5, 19.5]);
    expect(work("spain", [lot(400_000)]).tax).toBe(
      6000 * 0.19 + 44_000 * 0.21 + 150_000 * 0.23 + 100_000 * 0.27 + 100_000 * 0.3
    );
  });

  it("uses someone's own rates, and says when a cost isn't known", () => {
    expect(work("first", [lot(1000), lot(null)], [], { income: 10, gains: 0 })).toMatchObject({
      tax: 100,
      unknown: 1,
    });
  });
});

it("reads only rates that can be", () => {
  const kept = { first: { income: 12, gains: 101 }, spain: { income: 5 }, uk: null, mars: {} };
  expect(readOwnRates(JSON.stringify(kept))).toEqual({ first: { income: 12 } });
  for (const text of [null, "", "null", "[]", "7"]) expect(readOwnRates(text)).toEqual({});
});
