import { describe, expect, it } from "vitest";
import { AWAY_MS, noteVisit, readVisit } from "@/lib/last-visit";
import { compareThen } from "@/lib/since-visit";

describe("noteVisit", () => {
  const known = { who: "me", last: 1_000_000, since: null };
  it("starts another visit only after a while away", () => {
    expect(noteVisit(null, "me", 5)).toEqual({ who: "me", last: 5, since: null });
    const soon = known.last + AWAY_MS - 1;
    expect(noteVisit(known, "me", soon)).toEqual({ who: "me", last: soon, since: null });
    const later = known.last + AWAY_MS;
    const back = noteVisit(known, "me", later);
    expect(back).toEqual({ who: "me", last: later, since: known.last });
    // The news stays for as long as they look around.
    expect(noteVisit(back, "me", later + 60_000).since).toBe(known.last);
  });
  it("tells nobody when someone else was here, and forgives a clock that was wrong", () => {
    expect(noteVisit(known, "you", known.last + AWAY_MS).since).toBeNull();
    expect(noteVisit(known, "me", 5)).toEqual({ who: "me", last: 5, since: null });
  });
  it("reads only what is a visit", () => {
    expect(readVisit(JSON.stringify(known))).toEqual(known);
    for (const text of [null, "", "{", "null", "[]", '{"who":1,"last":2}']) {
      expect(readVisit(text)).toBeNull();
    }
  });
});

describe("compareThen", () => {
  const coin = (name: string, nowUsd: number, beforeUsd: number | null) => ({
    contract: name,
    name,
    nowUsd,
    beforeUsd,
  });
  it("compares the same coins, with the largest moves first", () => {
    const { value, movers } = compareThen([
      coin("UP", 120, 100),
      coin("DOWN", 50, 100),
      coin("EVEN", 100.1, 100),
      coin("DUST", 1, 0.1),
      coin("NEW", 1000, null),
    ]);
    expect(value?.nowUsd).toBeCloseTo(1271.1);
    expect(value?.changeUsd).toBeCloseTo(-29);
    expect(movers.map((m) => [m.name, Math.round(m.percent)])).toEqual([
      ["DOWN", -50],
      ["UP", 20],
    ]);
  });
  it("says nothing without prices from then", () => {
    expect(compareThen([coin("NEW", 5, null)])).toEqual({ value: null, movers: [] });
    expect(compareThen([])).toEqual({ value: null, movers: [] });
  });
});
