import { describe, expect, it } from "vitest";
import { describeWeek, isTimeForSummary, parseZone } from "@/lib/weekly-summary";

const coin = (name: string, nowUsd: number, beforeUsd: number | null) => ({
  name,
  nowUsd,
  beforeUsd,
});

describe("describeWeek", () => {
  it("says how it went, and what moved most", () => {
    expect(
      describeWeek([
        coin("ETH", 1100, 1000),
        coin("LINK", 540, 600),
        coin("SOL", 210, 200),
        coin("UNI", 121, 100),
        coin("DUST", 3, 1), // too small to be news
        coin("NEW", 50, null), // no price a week ago
      ])
    ).toEqual({
      title: "Your week: up 3.8%",
      message:
        "Your coins are worth $2,024.00, $73.00 more than a week ago. Up most: UNI +21.00%, ETH +10.00%. Down most: LINK -10.00%.",
    });
  });

  it("has a quiet week, and nothing to say without prices", () => {
    expect(describeWeek([coin("USDC", 100.01, 100)])).toEqual({
      title: "Your week: no change",
      message: "Your coins are worth $100.01, about the same as a week ago.",
    });
    expect(describeWeek([])).toBeNull();
    expect(describeWeek([coin("NEW", 5, null)])).toBeNull();
  });
});

it("comes on Monday from nine where someone is, or on Tuesday when that was missed", () => {
  const at = (time: string, zone = "America/New_York") => isTimeForSummary(zone, new Date(time));
  expect(at("2026-12-28T13:59:00Z")).toBe(false); // 8:59
  expect(at("2026-12-28T14:00:00Z")).toBe(true);
  expect(at("2026-12-28T00:30:00Z", "Asia/Tokyo")).toBe(true);
  expect(at("2026-12-29T23:00:00Z")).toBe(true);
  expect(at("2026-12-30T14:00:00Z")).toBe(false);
  expect(at("2026-12-27T20:00:00Z")).toBe(false);
});

it("takes only time zones that exist", () => {
  expect(parseZone("Europe/Amsterdam")).toBe("Europe/Amsterdam");
  for (const wrong of ["Mars/Base", "", 5, undefined]) {
    expect(() => parseZone(wrong)).toThrow("time zone");
  }
});
