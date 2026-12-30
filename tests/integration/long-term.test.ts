import { beforeEach, expect, it, vi } from "vitest";
import { es } from "@/lib/es";
import { translateSentence } from "@/lib/language";
import { checkLongTerm, describeSoon } from "@/lib/long-term";
import { prisma } from "@/lib/prisma";
import { checkEveryAlert } from "@/lib/total-alerts";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { POST as createAlert } from "@/app/api/alerts/route";

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  await hold("native", 10, 2000);
  await hold(LINK, 100, 8);
  await answer(createAlert(request("/", { type: "LONG_TERM", threshold: "5" })), 201);
});

const hold = (contract: string, amount: number, priceUsd: number) =>
  prisma.asset.create({
    data: {
      walletId: user.walletId,
      chainId: 1,
      contract,
      symbol: contract === LINK ? "LINK" : "ETH",
      name: contract === LINK ? "Chainlink" : "Ethereum",
      decimals: 18,
      balance: tokens(amount).toString(),
      priceUsd,
      valueUsd: amount * priceUsd,
    },
  });

/** Bought on such a day that it is long-term in some days from now. */
function buy(contract: string, amount: number, inDays: number) {
  const boughtOn = new Date(new Date().toISOString().slice(0, 10));
  // Long-term starts a year and a day later.
  boughtOn.setUTCDate(boughtOn.getUTCDate() + inDays - 1);
  boughtOn.setUTCFullYear(boughtOn.getUTCFullYear() - 1);
  return prisma.purchase.create({
    data: { userId: user.id, contract, boughtOn, amount, paidUsd: 100 },
  });
}
const told = async () =>
  (await prisma.notification.findMany({ orderBy: { createdAt: "asc" } })).map((n) => n.message);
const MORE = "If you sell before then, the US usually taxes a gain more.";

it("tells once, two weeks before", async () => {
  await buy("native", 1, 0);
  await buy("native", 2, 12);
  await buy("native", 3, 20);
  const { triggered } = await checkEveryAlert();
  expect(triggered).toHaveLength(1);
  expect(await told()).toEqual([`2 ETH will be long-term in 12 days. ${MORE}`]);
  expect((await checkEveryAlert()).triggered).toEqual([]);

  // Six days later the next one is near, and the first isn't told again.
  const day = new Date(new Date().toISOString().slice(0, 10));
  vi.useFakeTimers({ now: day.getTime() + 6.5 * 86_400_000, toFake: ["Date"] });
  try {
    // Two checks at the same time tell it once.
    await Promise.all([checkLongTerm(), checkLongTerm()]);
  } finally {
    vi.useRealTimers();
  }
  expect((await told()).slice(1)).toEqual([`3 ETH will be long-term in 14 days. ${MORE}`]);
});

it("tells about several coins together, and leaves out what isn't worth it", async () => {
  await buy("native", 1, 3);
  await buy(LINK, 50, 9);
  await checkEveryAlert(user.id);
  expect(await told()).toEqual([`Long-term within 9 days: 1 ETH, 50 LINK. ${MORE}`]);

  await prisma.alert.updateMany({ data: { watchedUntil: null } });
  await prisma.purchase.deleteMany();
  await buy(LINK, 1, 3);
  expect((await checkEveryAlert(user.id)).triggered).toEqual([]);
});

it("counts only coins that are still there, and stays quiet while it is paused", async () => {
  // They have 10. What was bought first is what is left when a sale wasn't written down.
  await buy("native", 9, -100);
  await buy("native", 5, 5);
  await prisma.alert.updateMany({ data: { isActive: false } });
  expect((await checkLongTerm()).checked).toBe(0);
  await prisma.alert.updateMany({ data: { isActive: true } });
  await checkLongTerm();
  expect(await told()).toEqual([`1 ETH will be long-term in 5 days. ${MORE}`]);
});

it("counts all of a coin, also what was added a moment ago and has no price yet", async () => {
  await buy("native", 10, 4);
  await prisma.asset.create({
    data: {
      portfolioId: (await prisma.portfolio.create({ data: { userId: user.id, name: "Mine" } })).id,
      chainId: 1,
      contract: "native",
      symbol: "ETH",
      decimals: 18,
      balance: tokens(5).toString(),
    },
  });
  await buy("native", 5, 6);
  fake.state.pricesDown = true;
  await checkLongTerm();
  expect(await told()).toEqual([`15 ETH will be long-term in 6 days. ${MORE}`]);
});

it("goes by the country that was chosen", async () => {
  await prisma.alert.deleteMany();
  for (const wait of ["germany", "portugal", "nowhere"]) {
    const body = { type: "LONG_TERM", wait };
    const { data } = await answer(createAlert(request("/", body)), 201);
    expect(data).toMatchObject({ wait: wait === "nowhere" ? "first" : wait });
    expect(data.condition).toBeUndefined();
  }
  // Portugal counts 365 days, and the others the day after a year.
  await buy("native", 5, 8);
  await checkLongTerm();
  const messages = (await told()).sort();
  expect(messages).toHaveLength(3);
  expect(messages[0]).toBe(`5 ETH will be long-term in 8 days. ${MORE}`);
  expect(messages[1]).toMatch(/^5 ETH will be tax-free in [67] days\. .* Portugal usually/);
  expect(messages[2]).toMatch(/^5 ETH will be tax-free in 8 days\. .* Germany can tax/);
});

it("finds the words for it, also in another language", () => {
  const coins = Array.from({ length: 7 }, (_, i) => ({ symbol: `C${i}`, amount: 1, days: i + 1 }));
  expect(describeSoon(coins).message).toContain("1 C4 and 2 more.");
  const { title, message } = describeSoon(coins.slice(0, 1));
  expect(message).toContain("1 C0 will be long-term tomorrow.");
  expect(translateSentence(es, title)).toBe("C0 pasará pronto a largo plazo");
  expect(translateSentence(es, message)).toBe(
    "1 C0 pasará a largo plazo mañana. Si vendes antes, EE. UU. suele cobrar más impuestos por una ganancia."
  );
  for (const method of ["germany", "australia", "portugal"] as const) {
    for (const some of [coins.slice(0, 1), coins.slice(1, 2), coins]) {
      const said = describeSoon(some, method);
      expect(translateSentence(es, said.title)).toMatch(/pronto/);
      expect(translateSentence(es, said.message)).toMatch(/Si vendes antes/);
      expect(translateSentence(es, said.message)).not.toMatch(/ will | within /);
    }
  }
  const many = describeSoon(coins.slice(0, 2));
  expect(translateSentence(es, many.title)).toBe("2 monedas pasarán pronto a largo plazo");
  expect(translateSentence(es, many.message)).toMatch(
    /^A largo plazo en 2 días o menos: 1 C0, 1 C1/
  );
});
