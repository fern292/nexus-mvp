import { beforeEach, expect, it, vi } from "vitest";
import { answer } from "../support/http";
import { createUser, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as read } from "@/app/api/gaps/route";
import { prisma } from "@/lib/prisma";

setUpTestWorld();

let userId: string;
beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
});

it("compares what is there with what is written down", async () => {
  expect((await answer(read())).data).toMatchObject({ gaps: [], isEmpty: true });
  const portfolio = await prisma.portfolio.create({
    data: {
      userId,
      name: "By hand",
      assets: {
        create: { contract: LINK, symbol: "LINK", balance: "12", decimals: 0, priceUsd: 10 },
      },
    },
  });
  const buy = { userId, contract: LINK, boughtOn: new Date("2025-01-05"), paidUsd: 50 };
  await prisma.purchase.create({ data: { ...buy, amount: 10 } });

  const { data } = await answer(read());
  expect(data).toMatchObject({ isEmpty: false, unsaid: 1, leftOut: 0 });
  expect(data.gaps).toMatchObject([{ kind: "cost", amount: 2, usd: 20, coin: { contract: LINK } }]);

  await prisma.purchase.create({ data: { ...buy, amount: 2 } });
  await prisma.portfolio.update({ where: { id: portfolio.id }, data: { keeper: "device" } });
  expect((await answer(read())).data).toMatchObject({ gaps: [], unsaid: 0 });
});

it("shows nobody the gaps of another one", async () => {
  const buy = { userId, contract: LINK, boughtOn: new Date("2025-01-05"), paidUsd: 50 };
  await prisma.purchase.create({ data: { ...buy, amount: 10 } });
  expect((await answer(read())).data.gaps).toHaveLength(1);
  session.user = { id: (await createUser(LINK)).id, isDemo: false };
  expect((await answer(read())).data.gaps).toEqual([]);
});
