import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/records/route";
import { prisma } from "@/lib/prisma";
import { backToRecord, belowRecord, middleBelow, type RecordList } from "@/lib/record-list";
import { storedRecords } from "@/lib/records";
import { answer, request } from "../support/http";
import { setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async () =>
  (await answer(GET(request("/api/market/records")))) as unknown as RecordList;
const setStable = (ids: string[]) => {
  const [data, at] = [ids, new Date()];
  return prisma.marketData.create({
    data: { key: "category:stablecoins", data, fetchedAt: at, startedAt: at },
  });
};

it("has the hundred largest coins with their record, without stablecoins", async () => {
  await setStable(["ethereum"]);
  expect(await storedRecords()).toBeNull();
  const { data } = await read();
  expect(data).toHaveLength(100);
  expect(data[0]).toMatchObject({ id: "bitcoin", price: 49300, high: 98600 });
  expect(data[0].highAt.slice(0, 10)).toBe("2025-10-06");
  expect(data.some((c) => c.id === "ethereum")).toBe(false);
  // Past its record since that was written down, so the record is now.
  const kaspa = data.find((c) => c.id === "kaspa")!;
  expect(kaspa.high).toBe(kaspa.price);
  expect(Date.now() - new Date(kaspa.highAt).getTime()).toBeLessThan(60_000);
  expect((await storedRecords())?.data).toEqual(data);
});

it("doesn't wait for a list of stablecoins that isn't there yet", async () => {
  const start = Date.now();
  const { data } = await read();
  expect(Date.now() - start).toBeLessThan(5_000);
  expect(data).toHaveLength(100);
  expect(data[1].id).toBe("ethereum");
});

it("works out the way down and the way back", () => {
  const coin = (price: number) => ({ price, high: 100 }) as RecordList["data"][number];
  expect(belowRecord(coin(25))).toBe(-75);
  expect(backToRecord(coin(25))).toBe(300);
  expect(belowRecord(coin(100))).toBe(0);
  expect(middleBelow([coin(90), coin(10), coin(40)])).toBeCloseTo(-60, 9);
  expect(middleBelow([coin(90), coin(10), coin(40), coin(60)])).toBeCloseTo(-50, 9);
});
