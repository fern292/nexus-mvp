import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as remove, GET as read, PUT as save } from "@/app/api/goal/route";
import { takeSnapshot } from "@/lib/portfolio";

setUpTestWorld();

const put = (body: unknown, status = 200) => answer(save(request("/", body, "PUT")), status);
let userId: string;
const worth = (valueUsd: number) =>
  prisma.asset.updateMany({ where: { contract: LINK }, data: { valueUsd } });
const told = () => prisma.notification.findMany({ where: { userId } });

beforeEach(async () => {
  const { id, walletId } = await createUser();
  userId = id;
  session.user = { id, isDemo: false };
  await prisma.asset.create({
    data: {
      walletId,
      contract: LINK,
      symbol: "LINK",
      balance: tokens(30).toString(),
      decimals: 18,
      chainId: 1,
      valueUsd: 300,
    },
  });
});

it("keeps a goal, and tells once when it is reached", async () => {
  expect((await answer(read())).data).toEqual({ goal: null, totalUsd: 300 });
  const goal = { usd: 1000, by: "2060-12-31" };
  expect((await put({ usd: "$1,000", by: goal.by })).data).toEqual({ goal, totalUsd: 300 });
  await takeSnapshot(userId);
  expect(await told()).toEqual([]);

  await worth(1000.5);
  await Promise.all([takeSnapshot(userId), takeSnapshot(userId)]);
  expect(await told()).toMatchObject([
    {
      title: "You reached your goal",
      message: "Your coins are worth $1,000.50, and your goal was $1,000.00.",
    },
  ]);
  // Going back and forth is no news.
  await worth(900);
  await takeSnapshot(userId);
  await worth(1100);
  await takeSnapshot(userId);
  expect(await told()).toHaveLength(1);

  // A new goal is. One that is reached already isn't.
  await put({ usd: 500 });
  await takeSnapshot(userId);
  expect(await told()).toHaveLength(1);
  await put({ usd: 2000 });
  await worth(2000);
  await takeSnapshot(userId);
  expect(await told()).toHaveLength(2);

  expect((await answer(remove())).data).toEqual({ goal: null, totalUsd: 2000 });
  expect((await answer(read())).data.goal).toBeNull();
});

it("refuses goals that can't be", async () => {
  for (const usd of [0, -5, "abc", null, undefined, 1e13]) await put({ usd }, 400);
  for (const by of ["2020-01-01", "2060-02-30", "soon", "2999-01-01", 5]) {
    await put({ usd: 100, by }, 400);
  }
  expect((await answer(read())).data.goal).toBeNull();
});
