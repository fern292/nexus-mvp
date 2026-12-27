import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readAlert, PUT as switchAlert } from "@/app/api/targets/alert/route";
import { GET as read, PUT as save } from "@/app/api/targets/route";
import { sendDriftAlerts } from "@/lib/drift";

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

describe("telling about drift", () => {
  const turn = (isOn: unknown, status = 200) =>
    answer(switchAlert(request("/", { isOn }, "PUT")), status);
  /** Let UNI cost this much, so that LINK has 300 of the total. Prices are read anew. */
  const setUni = async (usd: number | null) => {
    if (usd) fake.state.prices[UNI] = { usd, change24h: 0 };
    await prisma.asset.updateMany({ data: { priceUpdatedAt: null } });
  };
  const titles = async () =>
    (await prisma.notification.findMany({ orderBy: { createdAt: "asc" } })).map((n) => n.title);

  it("happens once for each time a coin drifts", async () => {
    await put([{ contract: LINK, percent: 75 }]);
    await setUni(12); // 50%
    expect(await sendDriftAlerts()).toBe(0);
    expect((await answer(readAlert())).data).toEqual({ isOn: false });

    // What is far off when it is switched on is on the page already.
    await turn("yes", 400);
    expect((await turn(true)).data).toEqual({ isOn: true });
    expect(await sendDriftAlerts()).toBe(0);
    await setUni(4); // 75%
    expect(await sendDriftAlerts()).toBe(0);

    await setUni(6); // 66.7%
    const both = await Promise.all([sendDriftAlerts(), sendDriftAlerts()]);
    expect(both.sort()).toEqual([0, 1]);
    expect(await prisma.notification.findMany()).toMatchObject([
      {
        title: "Chainlink drifted from your target",
        message: "Chainlink is 66.7% of your coins now, and you want 75%. Buy $37.50 to get there.",
      },
    ]);

    // A little nearer isn't back yet.
    await setUni(5.05); // 70.4%
    expect(await sendDriftAlerts()).toBe(0);
    await setUni(6);
    expect(await sendDriftAlerts()).toBe(0);
    await setUni(4);
    expect(await sendDriftAlerts()).toBe(0);
    await setUni(6);
    expect(await sendDriftAlerts()).toBe(1);

    await setUni(4);
    await sendDriftAlerts();
    await turn(false);
    await setUni(6);
    expect(await sendDriftAlerts()).toBe(0);
    expect(await titles()).toHaveLength(2);
  });

  it("names several coins in one go", async () => {
    await put([
      { contract: LINK, percent: 75 },
      { contract: UNI, percent: 25 },
    ]);
    await turn(true);
    await setUni(12);
    expect(await sendDriftAlerts()).toBe(1);
    expect(await prisma.notification.findFirst()).toMatchObject({
      title: "2 coins drifted from your target mix",
      message: "Chainlink 50% instead of 75%, Uniswap 50% instead of 25%.",
    });
  });

  it("waits while a price is missing", async () => {
    await put([
      { contract: LINK, percent: 75 },
      { contract: UNI, percent: 25 },
    ]);
    await turn(true);
    delete fake.state.prices[UNI];
    await prisma.asset.updateMany({ where: { contract: UNI }, data: { priceUsd: null } });
    await setUni(null);
    expect(await sendDriftAlerts()).toBe(0);
    await setUni(4);
    expect(await sendDriftAlerts()).toBe(0);
  });
});
