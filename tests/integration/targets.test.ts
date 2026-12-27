import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as read, PUT as save } from "@/app/api/targets/route";

setUpTestWorld();

const put = (targets: unknown, status = 200) =>
  answer(save(request("/", { targets }, "PUT")), status);

beforeEach(async () => {
  const { id, walletId } = await createUser();
  session.user = { id, isDemo: false };
  await prisma.asset.createMany({
    data: [
      { contract: LINK, symbol: "LINK", balance: tokens(30).toString() },
      { contract: UNI, symbol: "UNI", balance: tokens(25).toString() },
    ].map((a) => ({ ...a, walletId, decimals: 18, chainId: 1 })),
  });
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 }, [UNI]: { usd: 4, change24h: 0 } };
});

it("puts what someone wants next to what they have", async () => {
  expect((await answer(read())).data).toMatchObject({
    totalUsd: 400,
    coins: [
      { coin: { contract: LINK }, valueUsd: 300, share: 75, target: null },
      { coin: { contract: UNI }, valueUsd: 100, share: 25, target: null },
    ],
  });
  const { data } = await put([
    { contract: LINK, percent: 60 },
    { contract: "0xnot-theirs", percent: 1 },
  ]);
  expect(data.coins.map((c: { target: number }) => c.target)).toEqual([60, null]);

  // A coin that was sold keeps its target, so that it shows what to buy back.
  await prisma.asset.deleteMany({ where: { contract: LINK } });
  expect((await answer(read())).data.coins).toMatchObject([
    { coin: { contract: UNI }, share: 100 },
    { coin: { contract: LINK }, valueUsd: 0, share: 0, target: 60 },
  ]);
  await put([]);
  expect(await prisma.target.count()).toBe(0);
});

it("refuses a mix that can't be", async () => {
  await put("everything", 400);
  await put([{ contract: LINK, percent: -1 }], 400);
  const { error } = await put(
    [
      { contract: LINK, percent: 60 },
      { contract: UNI, percent: 41 },
    ],
    400
  );
  expect(error).toContain("101%");
});
