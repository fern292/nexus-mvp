import { describe, expect, it } from "vitest";
import { addUpEarned, monthsUntil } from "@/lib/earned";
import { compareSold, judge } from "@/lib/never-sold";
import { bondOf, compareAll } from "@/lib/together";

const coin = (contract: string) => ({ contract, id: null, symbol: contract, name: contract });

describe("what was sold, had it been kept", () => {
  const sale = (id: string, name: string, day: string, amount: number, receivedUsd: number) => ({
    ...{ id, coin: coin(name), day, amount, receivedUsd },
  });

  it("adds up only sales of coins with a price", () => {
    const answer = compareSold(
      [
        sale("1", "A", "2025-01-01", 2, 100),
        sale("2", "A", "2025-03-01", 1, 10),
        sale("3", "GONE", "2025-02-01", 5, 70),
      ],
      (c) => (c === "A" ? 30 : null)
    );
    expect(answer).toMatchObject({ receivedUsd: 110, nowUsd: 90, better: 1, priced: 2 });
    expect(answer.sales.map((s) => [s.id, s.nowUsd])).toEqual([
      ["2", 30],
      ["3", null],
      ["1", 60],
    ]);
    expect(answer.coins).toMatchObject([{ amount: 3, receivedUsd: 110, nowUsd: 90 }]);
  });

  it("calls a hair of difference the same", () => {
    expect([judge(100, 100.5), judge(100, 90), judge(100, 110), judge(0, 0)]).toEqual([
      "same",
      "sold",
      "kept",
      "same",
    ]);
  });
});

describe("what coins earned", () => {
  it("has twelve months, also across a new year", () => {
    const months = monthsUntil("2027-01-31", 12);
    expect([months.length, months[0], months.at(-2), months.at(-1)]).toEqual([
      ...[12, "2026-02", "2026-12", "2027-01"],
    ]);
  });

  it("adds up by month, year and coin", () => {
    const came = (name: string, day: string, amount: number, usd: number) => ({
      ...{ coin: coin(name), day, amount, usd },
    });
    const answer = addUpEarned(
      [
        came("A", "2026-12-01", 1, 10),
        came("A", "2024-05-01", 1, 5),
        came("B", "2026-12-30", 9, 3),
      ],
      (c) => (c === "A" ? 20 : null),
      "2026-12-31"
    );
    // B has no price, so it counts for what it was worth when it came in.
    expect(answer).toMatchObject({ thenUsd: 18, nowUsd: 43, since: "2024-05-01" });
    expect(answer.coins).toMatchObject([
      { times: 2, amount: 2, thenUsd: 15, nowUsd: 40 },
      { times: 1, nowUsd: null },
    ]);
    expect(answer.months.at(-1)).toEqual({ month: "2026-12", usd: 13 });
    expect(answer.months.slice(0, -1).every((m) => m.usd === 0)).toBe(true);
    expect(answer.years).toEqual([
      { year: 2026, usd: 13 },
      { year: 2024, usd: 5 },
    ]);
  });
});

describe("coins that move together", () => {
  const days = Array.from({ length: 60 }, (_, i) => `day ${i}`);
  const wave = days.map((_, i) => Math.sin(i * 1.7) / 20);
  const other = days.map((_, i) => Math.cos(i * 0.9) / 20);
  const moving = (name: string, share: number, moves: Array<number | null>, isStable = false) => ({
    ...{ coin: coin(name), share, moves, isStable },
  });

  it("finds the pair that moves as one, and leaves out stablecoins", () => {
    const answer = compareAll(
      [
        moving("A", 50, wave),
        moving("USD", 20, wave, true),
        moving(
          "B",
          20,
          wave.map((m) => m * 2)
        ),
        moving("C", 10, other),
      ],
      days
    );
    expect(answer.pairs).toHaveLength(3);
    expect(answer.pairs[0]).toMatchObject({ a: { name: "A" }, b: { name: "B" } });
    expect(answer.pairs[0].score).toBeCloseTo(1);
    expect(answer.pairs[0].sameDays).toBe(answer.pairs[0].days);
    expect(answer.coins.at(-1)?.coin.name).toBe("C");
    expect(answer.stableShare).toBe(20);
    // The larger the holdings, the more their pair counts: 1,000 of 1,700.
    expect(answer.score).toBeCloseTo(1000 / 1700, 0);
    expect([0.9, 0.6, 0.3, 0].map(bondOf)).toEqual(["one", "mostly", "little", "own"]);
    expect(answer.worst).toMatchObject({ of: 3 });
    expect(answer.worst!.fell).toBeGreaterThan(1);
  });

  it("says nothing about one coin, or about too few days", () => {
    expect(compareAll([moving("A", 100, wave)], days)).toMatchObject({ score: null, worst: null });
    const short = wave.map((m, i) => (i < 20 ? m : null));
    expect(compareAll([moving("A", 50, wave), moving("B", 50, short)], days).score).toBeNull();
  });
});
