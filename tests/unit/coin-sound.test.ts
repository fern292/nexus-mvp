import { describe, expect, it } from "vitest";
import { coinSound } from "@/lib/coin-sound";

describe("coinSound", () => {
  const rate = 44_100;
  const samples = coinSound(rate);

  it("is short, loud enough and never clipped", () => {
    expect(samples.length / rate).toBeGreaterThan(1);
    expect(samples.length / rate).toBeLessThan(2);
    const peak = Math.max(...Array.from(samples, Math.abs));
    expect(peak).toBeGreaterThan(0.7);
    expect(peak).toBeLessThanOrEqual(0.9);
  });

  it("ends in silence, so it stops without a click", () => {
    expect(Math.abs(samples[samples.length - 1])).toBeLessThan(0.001);
  });

  it("is the same every time, at whatever rate a device plays", () => {
    expect(coinSound(rate)).toEqual(samples);
    expect(coinSound(48_000).every(Number.isFinite)).toBe(true);
  });
});
