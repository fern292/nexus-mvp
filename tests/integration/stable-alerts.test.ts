import { beforeEach, expect, it, vi } from "vitest";
import { es } from "@/lib/es";
import { translateSentence } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { staysAtOne } from "@/lib/stable-alerts";
import { checkEveryAlert } from "@/lib/total-alerts";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { POST as createAlert } from "@/app/api/alerts/route";

setUpTestWorld();

const DOLLAR = "0x5555555555555555555555555555555555555555";
const OTHER = "0x6666666666666666666666666666666666666666";
let user: Awaited<ReturnType<typeof createUser>>;
/** What each costs now, after a year at what comes last. */
const set = (contract: string, usd: number, past = 1) => {
  fake.state.prices[contract] = { usd, change24h: 0, past };
};
const hold = (contract: string, symbol: string, amount = 500) =>
  prisma.asset.create({
    data: {
      walletId: user.walletId,
      chainId: 1,
      contract,
      symbol,
      name: symbol,
      decimals: 18,
      balance: tokens(amount).toString(),
    },
  });
const told = async () =>
  (await prisma.notification.findMany({ orderBy: { createdAt: "asc" } })).map((n) => n.title);

beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  await hold(DOLLAR, "USDX");
  await hold(OTHER, "USDY");
  await hold(LINK, "LINK");
  set(DOLLAR, 1);
  set(OTHER, 1);
  // Cheap, but it never was at a dollar for long.
  set(LINK, 0.5, 0.7);
  await answer(createAlert(request("/", { type: "STABLE_SLIP" })), 201);
});

it("tells once about each coin, again when it is much worse, and anew after it was back", async () => {
  await checkEveryAlert();
  set(DOLLAR, 0.992);
  await checkEveryAlert();
  expect(await told()).toEqual([]);

  set(DOLLAR, 0.985);
  // Two checks at the same time tell it once.
  await Promise.all([checkEveryAlert(), checkEveryAlert()]);
  expect(await told()).toEqual(["USDX slipped below $1"]);
  expect((await prisma.notification.findFirstOrThrow()).message).toMatch(/^USDX is at \$0\.9\d\. /);

  const { title, message } = await prisma.notification.findFirstOrThrow();
  expect(translateSentence(es, title)).toBe("USDX bajó de $1");
  expect(translateSentence(es, message)).toMatch(
    /^USDX está a \$0\.9\d\. Debería .* seguir bajando\.$/
  );

  // Another one is told as well, and a little up and down isn't.
  set(DOLLAR, 0.993);
  set(OTHER, 0.98);
  await checkEveryAlert();
  set(DOLLAR, 0.985);
  await checkEveryAlert();
  expect(await told()).toEqual(["USDX slipped below $1", "USDY slipped below $1"]);

  set(DOLLAR, 0.9);
  await checkEveryAlert();
  await checkEveryAlert();
  expect(await told()).toHaveLength(3);

  set(DOLLAR, 1);
  await checkEveryAlert();
  set(DOLLAR, 0.98);
  await checkEveryAlert();
  expect(await told()).toHaveLength(4);
});

it("leaves out next to nothing of a coin, and stays quiet without prices", async () => {
  await prisma.asset.updateMany({ where: { contract: DOLLAR }, data: { balance: "1000" } });
  set(DOLLAR, 0.5);
  expect((await checkEveryAlert()).triggered).toEqual([]);
  set(OTHER, 0.98);
  fake.state.pricesDown = true;
  expect((await checkEveryAlert().catch(() => ({ triggered: [] }))).triggered).toEqual([]);
  fake.state.pricesDown = false;
  expect((await checkEveryAlert()).triggered).toHaveLength(1);
});

it("knows a coin that is meant to stay at $1 by its prices", () => {
  const year = (price: (day: number) => number) => Array.from({ length: 365 }, (_, i) => price(i));
  expect(staysAtOne(year(() => 1.002))).toBe(true);
  // It slipped for a month, and before that was where it should be.
  expect(staysAtOne(year((i) => (i < 30 ? 0.9 : 1)))).toBe(true);
  expect(staysAtOne(year(() => 1.08))).toBe(false);
  expect(staysAtOne(year((i) => 0.5 + i / 365))).toBe(false);
  expect(staysAtOne([1, 1, 1])).toBe(false);
});
