import { beforeEach, expect, it, vi } from "vitest";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readEarned } from "@/app/api/earned/route";
import { GET as readNeverSold } from "@/app/api/never-sold/route";
import { GET as readTogether } from "@/app/api/together/route";
import { prisma } from "@/lib/prisma";

setUpTestWorld();

let userId: string;
const trade = (data: {
  kind?: "BUY" | "SELL";
  amount: number;
  paidUsd: number;
  [k: string]: unknown;
}) =>
  prisma.purchase.create({
    data: { userId, contract: LINK, boughtOn: new Date("2025-03-01"), ...data },
  });
beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  await trade({ amount: 10, paidUsd: 50 });
  await trade({ amount: 2, paidUsd: 14, isReward: true });
  await trade({ kind: "SELL", amount: 4, paidUsd: 30 });
  await trade({ kind: "SELL", amount: 1, paidUsd: 9, spentAs: "paid" });
});

it("counts real sales only, at the price of today", async () => {
  const { data } = await answer(readNeverSold());
  expect(data).toMatchObject({ receivedUsd: 30, nowUsd: 40, better: 0, priced: 1 });
  expect(data.sales).toHaveLength(1);
});

it("counts rewards only", async () => {
  const { data } = await answer(readEarned());
  expect(data).toMatchObject({ thenUsd: 14, nowUsd: 20, coins: [{ times: 1, amount: 2 }] });
});

it("still shows the list when nobody knows a price", async () => {
  fake.state.prices = {};
  const { data } = await answer(readNeverSold());
  expect(data).toMatchObject({ priced: 0, sales: [{ nowUsd: null }] });
});

it("shows nobody what belongs to someone else, and asks to sign in", async () => {
  session.user = { id: (await createUser(LINK)).id, isDemo: false };
  expect((await answer(readNeverSold())).data.sales).toEqual([]);
  expect((await answer(readEarned())).data.coins).toEqual([]);
  expect((await answer(readTogether())).data).toMatchObject({ pairs: [], score: null });
  session.user = null;
  for (const read of [readNeverSold, readEarned, readTogether]) await answer(read(), 401);
});
