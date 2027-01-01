import { beforeEach, expect, it, vi } from "vitest";
import { POST as join } from "@/app/api/account/join/route";
import { PUT as addWay } from "@/app/api/account/ways/route";
import { POST as addAlert } from "@/app/api/alerts/route";
import { POST as receive } from "@/app/api/demo/receive/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { POST as follow } from "@/app/api/wallets/route";
import { authOptions } from "@/lib/auth";
import { runScheduledCheck } from "@/lib/cron";
import { createDemoUser } from "@/lib/demo-user";
import { sendCode } from "@/lib/email-code";
import { toAmount } from "@/lib/format";
import { makeTr } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { watchWallets } from "@/lib/wallet-events";
import { request } from "../support/http";
import { DEMO_ADDRESS, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));

setUpTestWorld();

const EMAIL = "someone@example.com";
const REAL = "0x4444444444444444444444444444444444444444";
const AAVE = "0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9";
const at = <T>(params: T) => ({ params: Promise.resolve(params) });
let id = "";
let typed = "";

let asked = 0;
async function codeFor(email: string) {
  await sendCode(email, `203.0.113.${++asked}`, makeTr("en", null));
  return (fake.state.emails as unknown as { text: string }[]).at(-1)!.text.slice(0, 6);
}
const ok = async (response: Promise<Response>) => {
  const res = await response;
  const json = await res.json();
  expect(res.status, JSON.stringify(json)).toBeLessThan(300);
  return json;
};
const keep = async (email = EMAIL) =>
  ok(addWay(request("/api/account/ways", { email, code: await codeFor(email) })));
const user = () => prisma.user.findUniqueOrThrow({ where: { id } });

beforeEach(async () => {
  fake.state.prices = {
    native: { usd: 2000, change24h: 1 },
    [LINK]: { usd: 20, change24h: -2 },
    [AAVE]: { usd: 100, change24h: 0 },
  };
  ({ id } = await createDemoUser(DEMO_ADDRESS));
  session.user = { id, address: DEMO_ADDRESS, email: null, isDemo: true };
  ({ id: typed } = await prisma.portfolio.findFirstOrThrow({
    where: { userId: id, isSynced: false },
  }));
});

it("leaves an empty account of their own when nothing was added", async () => {
  expect(await keep()).toEqual({ status: "added" });
  expect(await user()).toMatchObject({
    isDemo: false,
    samples: null,
    email: EMAIL,
    signInAddress: null,
    goalUsd: null,
  });
  const where = { userId: id };
  expect(await prisma.portfolio.findMany({ where })).toHaveLength(1);
  expect(await prisma.wallet.count({ where })).toBe(0);
  expect(await prisma.asset.count()).toBe(0);
  expect(await prisma.purchase.count({ where })).toBe(0);
  expect(await prisma.alert.count({ where })).toBe(0);
  expect(await prisma.notification.count({ where })).toBe(0);
  const history = await prisma.portfolioSnapshot.findMany({ where });
  expect(history.filter((s) => Number(s.totalUsd) > 0)).toEqual([]);
});

it("keeps what the visitor added, and takes only the samples out", async () => {
  fake.state.wallets[REAL] = { eth: tokens(3), tokens: {} };
  const synced = await prisma.portfolio.findFirstOrThrow({
    where: { userId: id, isSynced: true },
  });
  await ok(follow(request("/", { address: REAL, portfolioId: synced.id })));
  await ok(receive(request("/", { size: "few" })));
  await ok(addToken(request("/", { contract: AAVE, amount: "3" }), at({ id: typed })));
  const alert = { type: "PRICE_ABOVE", contract: AAVE, threshold: "500" };
  await ok(addAlert(request("/", alert)));
  await prisma.note.create({ data: { userId: id, contract: AAVE, text: "Mine" } });
  await prisma.user.update({ where: { id }, data: { goalUsd: 1234 } });
  // One sample changed by hand is somebody's own number.
  const [sample] = await prisma.purchase.findMany({ where: { userId: id, portfolioId: null } });
  await prisma.purchase.update({ where: { id: sample.id }, data: { paidUsd: 77 } });

  await keep();
  const where = { userId: id };
  expect((await prisma.wallet.findMany({ where })).map((w) => w.address)).toEqual([REAL]);
  const assets = await prisma.asset.findMany({ where: { portfolioId: typed } });
  expect(assets.map((a) => [a.contract, toAmount(a.balance, a.decimals)])).toEqual([[AAVE, 3]]);
  expect(await prisma.alert.findMany({ where })).toMatchObject([{ contract: AAVE }]);
  expect(await prisma.note.count({ where })).toBe(1);
  expect((await user()).goalUsd).toBe(1234);
  const trades = await prisma.purchase.findMany({ where: { ...where, portfolioId: null } });
  expect(trades.map((t) => t.paidUsd)).toEqual([77]);
});

it("takes the sample amount out of a coin they bought more of", async () => {
  const asset = await prisma.asset.findFirstOrThrow({ where: { portfolioId: typed } });
  const had = toAmount(asset.balance, asset.decimals);
  await prisma.purchase.create({
    data: {
      userId: id,
      portfolioId: typed,
      kind: "BUY",
      contract: asset.contract,
      amount: 2,
      paidUsd: 50,
      boughtOn: new Date("2026-05-01"),
    },
  });
  await prisma.asset.update({
    where: { id: asset.id },
    data: { balance: BigInt(Math.round((had + 2) * 10 ** asset.decimals)).toString() },
  });
  await keep();
  const [left, ...others] = await prisma.asset.findMany({ where: { portfolioId: typed } });
  expect(others).toEqual([]);
  expect(left.contract).toBe(asset.contract);
  expect(toAmount(left.balance, left.decimals)).toBeCloseTo(2, 6);
});

it("joins an account the address already opens, without the samples", async () => {
  const other = await prisma.user.create({
    data: { email: EMAIL, portfolios: { create: { name: "Mine" } } },
    include: { portfolios: true },
  });
  const own = { userId: other.id, portfolioId: other.portfolios[0].id, kind: "BUY" as const };
  await prisma.purchase.create({
    data: { ...own, contract: LINK, amount: 1, paidUsd: 9, boughtOn: new Date("2026-05-01") },
  });
  await ok(addToken(request("/", { contract: AAVE, amount: "3" }), at({ id: typed })));
  const { status, offer } = await keep();
  expect(status).toBe("taken");
  // Nothing has changed until they say so.
  expect(await user()).toMatchObject({ isDemo: true, email: null });
  expect(await prisma.wallet.count({ where: { userId: id } })).toBe(2);

  await ok(join(request("/api/account/join", { ticket: offer.ticket })));
  expect(await prisma.user.findUnique({ where: { id: other.id } })).toBeNull();
  expect(await user()).toMatchObject({ isDemo: false, email: EMAIL, samples: null });
  expect(await prisma.wallet.count({ where: { userId: id } })).toBe(0);
  const names = (await prisma.portfolio.findMany({ where: { userId: id } })).map((p) => p.name);
  expect(names.sort()).toEqual(["Long term", "Mine"]);
});

it("shows in the session what it has become, and until when a demo lasts", async () => {
  const jwt = authOptions.callbacks!.jwt as (p: object) => Promise<object>;
  const token = { id, address: DEMO_ADDRESS, email: null, isDemo: true, demoEnds: 5 };
  expect(await jwt({ token: { ...token }, trigger: "update" })).toEqual(token);
  await keep();
  expect(await jwt({ token: { ...token }, trigger: "update" })).toEqual({
    id,
    address: null,
    email: EMAIL,
    isDemo: false,
    demoEnds: null,
  });
});

it("is kept no more by the cleanup once it is an account", async () => {
  await keep();
  await prisma.user.update({ where: { id }, data: { createdAt: new Date(0) } });
  await runScheduledCheck();
  expect(await user()).toMatchObject({ isDemo: false });
});

it("is watched like an account once alerts go to a device, except for its pretend wallets", async () => {
  process.env.ALCHEMY_AUTH_TOKEN ??= "token";
  fake.state.wallets[REAL] = { eth: tokens(3), tokens: {} };
  const synced = await prisma.portfolio.findFirstOrThrow({
    where: { userId: id, isSynced: true },
  });
  await ok(follow(request("/", { address: REAL, portfolioId: synced.id })));
  await prisma.wallet.updateMany({ data: { syncStartedAt: new Date(0) } });
  expect(await runScheduledCheck()).toMatchObject({ walletsSynced: 0 });
  await prisma.pushDevice.create({
    data: { userId: id, endpoint: "https://push.example/1", p256dh: "a", auth: "b" },
  });
  expect((await runScheduledCheck()).walletsSynced).toBeGreaterThan(0);
  await watchWallets();
  expect([...fake.state.watched].filter((a) => a !== REAL)).toEqual([]);
});
