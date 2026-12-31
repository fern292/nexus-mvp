import { expect, it } from "vitest";
import { isUrgent, isWhole } from "@/lib/permission-notes";

it("is only sure when every network was read from the first day", () => {
  expect(isWhole({ since: null, unread: [] })).toBe(true);
  expect(isWhole({ since: null, unread: ["Base"] })).toBe(false);
  expect(isWhole({ since: "2026-01-01", unread: [] })).toBe(false);
});

it("points out what can be taken now, and whoever isn't an app", () => {
  const none = { atRiskUsd: 0, isPerson: false, isCollection: false };
  expect([none, { ...none, atRiskUsd: 1 }, { ...none, isPerson: true }].map(isUrgent)).toEqual([
    ...[false, true, true],
  ]);
});
