import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/supplies/route";
import { prisma } from "@/lib/prisma";
import { endOf, storedSupplies } from "@/lib/supplies";
import { type SupplyList, toCome, worthToCome } from "@/lib/supply-list";
import { answer, request } from "../support/http";
import { setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async () => (await answer(GET(request("/")))) as unknown as SupplyList;

it("works out what is still to come", () => {
  expect(toCome({ now: 75, end: 100 })).toBe(25);
  expect(worthToCome({ now: 75, end: 100, price: 2 })).toBe(50);
  expect(endOf(75, { total: 80, max: 100 })).toEqual({
    end: 100,
    hasLimit: true,
    isLocked: false,
  });
  expect(endOf(75, { total: 95, max: 100 }).isLocked).toBe(true);
  expect(endOf(75, { total: 80, max: null })).toEqual({
    end: 80,
    hasLimit: false,
    isLocked: true,
  });
  // Never less than there are now, or that would be a negative number to come.
  expect(endOf(75, { total: 74.9, max: null })).toEqual({
    end: 75,
    hasLimit: false,
    isLocked: false,
  });
});

it("has the largest coins, without stablecoins", async () => {
  const at = new Date();
  await prisma.marketData.create({
    data: {
      key: "category:stablecoins",
      data: ["ethereum"],
      fetchedAt: at,
      startedAt: at,
    },
  });
  expect(await storedSupplies()).toBeNull();
  const { data } = await read();
  expect(data).toHaveLength(100);
  expect(data[0]).toMatchObject({ id: "bitcoin", end: 21e6, hasLimit: true });
  expect(data.some((c) => c.id === "ethereum")).toBe(false);
  const link = data.find((c) => c.id === "chainlink")!;
  expect(toCome(link)).toBeCloseTo(30);
  expect(worthToCome(link)).toBeCloseTo(2.4e9);
  expect((await storedSupplies())?.data).toEqual(data);
});

it("leaves out coins nobody gave a number for", async () => {
  await read();
  await prisma.marketData.update({
    where: { key: "supplies" },
    data: { data: { bitcoin: { total: null, max: 21e6 } } },
  });
  expect((await storedSupplies())?.data.map((c) => c.id)).toEqual(["bitcoin"]);
});
