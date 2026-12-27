import { expect, it } from "vitest";
import { placeMarks } from "@/lib/chart-marks";

const points = [
  { at: "2026-03-01T12:00:00Z", totalUsd: 100 },
  { at: "2026-03-03T12:00:00Z", totalUsd: 200 },
  { at: "2026-03-05T06:00:00Z", totalUsd: 150 },
];
const trade = (boughtOn: string, kind: "BUY" | "SELL" = "BUY") => ({
  id: boughtOn,
  kind,
  boughtOn,
  amount: 1,
  paidUsd: 1,
});

it("puts purchases and sales on the line, and leaves out earlier ones", () => {
  const marks = placeMarks(points, [
    trade("2026-03-05", "SELL"),
    trade("2026-03-02"),
    trade("2026-03-01"),
    trade("2026-02-20"),
  ]);
  expect(marks.map(({ id, kind, usd }) => [id, kind, usd])).toEqual([
    ["2026-03-01", "BUY", 100],
    ["2026-03-02", "BUY", 150],
    ["2026-03-05", "SELL", 150], // still before noon, so at the end
  ]);
  expect(marks[2].at).toBe(new Date(points[2].at).getTime());
});

it("needs a line", () => {
  expect(placeMarks(points.slice(0, 1), [trade("2026-03-01")])).toEqual([]);
});
