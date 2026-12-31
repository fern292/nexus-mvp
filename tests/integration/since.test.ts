import { beforeEach, expect, it, vi } from "vitest";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as read } from "@/app/api/since/route";
import { prisma } from "@/lib/prisma";

setUpTestWorld();

const DAY = 24 * 60 * 60_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const since = (at: string) =>
  read(request(`/api/since?at=${encodeURIComponent(at)}`, undefined, "GET"));

beforeEach(async () => {
  const { id: userId } = await createUser();
  session.user = { id: userId, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  await prisma.portfolio.create({
    data: {
      userId,
      name: "By hand",
      assets: { create: { contract: LINK, symbol: "LINK", balance: "12", decimals: 0 } },
    },
  });
  await prisma.notification.createMany({
    data: [1, 2, 3, 4, 20].map((days) => ({
      userId,
      title: `Told ${days} days ago`,
      message: "",
      createdAt: ago(days),
    })),
  });
});

it("tells what happened since a moment", async () => {
  const { data } = await answer(since(ago(7)));
  // The test world has everything at half the price until two days ago.
  expect(data.value).toMatchObject({ nowUsd: 120, changeUsd: 60, percent: 100 });
  expect(data.movers).toMatchObject([{ contract: LINK, percent: 100 }]);
  expect(data.arrivals).toEqual({ count: 0, newest: [] });
  expect(data.notices.count).toBe(4);
  expect(data.notices.newest.map((n: { title: string }) => n.title)).toEqual([
    "Told 1 days ago",
    "Told 2 days ago",
    "Told 3 days ago",
  ]);
});

it("still tells the rest without prices", async () => {
  fake.state.pricesDown = true;
  const { data } = await answer(since(ago(7)));
  expect(data).toMatchObject({ value: null, movers: [], notices: { count: 4 } });
});

it("only answers about the past, and about oneself", async () => {
  await answer(since("yesterday"), 400);
  await answer(since(ago(-1)), 400);
  session.user = { id: (await createUser(LINK)).id, isDemo: false };
  expect((await answer(since(ago(7)))).data).toMatchObject({ value: null, notices: { count: 0 } });
});
