import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BIG_ARRIVAL_USD, coinSize } from "@/lib/coin-feedback";

describe("coinSize", () => {
  it("plays the longer sound from the limit up", () => {
    expect(coinSize([{ valueUsd: BIG_ARRIVAL_USD - 0.01 }])).toBe("few");
    expect(coinSize([{ valueUsd: BIG_ARRIVAL_USD }])).toBe("many");
  });

  it("goes by the total of what arrived together", () => {
    const half = { valueUsd: BIG_ARRIVAL_USD / 2 };
    expect(coinSize([half])).toBe("few");
    expect(coinSize([half, half])).toBe("many");
  });

  it("plays the handful when there is no price", () => {
    expect(coinSize([{ valueUsd: null }])).toBe("few");
    expect(coinSize([{ valueUsd: null }, { valueUsd: BIG_ARRIVAL_USD }])).toBe("many");
  });
});

describe("the sound files", () => {
  it.each(["few", "many"])("coins-%s.mp3 is there and small", (size) => {
    const file = readFileSync(`public/sounds/coins-${size}.mp3`);
    expect(file.length).toBeGreaterThan(10_000);
    expect(file.length).toBeLessThan(50_000);
  });
});
