import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as open } from "@/app/api/shared/route";
import { DELETE, GET, PUT } from "@/app/api/shares/route";
import { prisma } from "@/lib/prisma";
import { NATIVE } from "@/lib/tokens";
import { request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));

setUpTestWorld();

const LINK = "0x514910771af9ca656af840dff83e8264ecf986ca";
const DUST = "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599";
const ETHER = "1000000000000000000";
let id = "";
let portfolioId = "";

const path = (portfolio?: string) => `/api/shares${portfolio ? `?portfolioId=${portfolio}` : ""}`;
const turnOn = async (showsGain = false, portfolio: string | undefined = portfolioId) => {
  const res = await PUT(request(path(portfolio), { showsGain }, "PUT"));
  expect(res.status).toBe(200);
  return (await res.json()).data as { key: string; showsGain: boolean };
};
/** As someone who isn't signed in. */
async function look(key: unknown) {
  const before = session.user;
  session.user = null;
  const res = await open(request("/api/shared", { key }, "POST"));
  session.user = before;
  return { status: res.status, cache: res.headers.get("cache-control"), body: await res.json() };
}
const token = (contract: string, symbol: string, balance: string, usd: number) => ({
  contract,
  symbol,
  name: symbol,
  decimals: 18,
  balance,
  priceUsd: usd,
  valueUsd: (Number(balance) / 1e18) * usd,
  change24h: 10,
  priceUpdatedAt: new Date(),
});

beforeEach(async () => {
  ({ id } = await createUser());
  await prisma.portfolio.deleteMany();
  session.user = { id, address: WALLET, email: null, isDemo: false };
  const made = await prisma.portfolio.create({
    data: {
      userId: id,
      name: "My secret name",
      assets: {
        create: [
          token(NATIVE, "ETH", `3${ETHER.slice(1)}`, 2000),
          token(LINK, "LINK", `200${ETHER.slice(1)}`, 10),
          token(DUST, "WBTC", ETHER, 13),
        ],
      },
    },
  });
  portfolioId = made.id;
});

describe("a private link to a portfolio", () => {
  it("shows whole percentages, and nothing that says how much or whose", async () => {
    const { key } = await turnOn();
    expect(key).toMatch(/^[\w-]{32}$/);
    const { status, cache, body } = await look(key);
    expect(status).toBe(200);
    expect(cache).toBe("no-store");
    expect(body.data).toMatchObject({ restPercent: 0, change24hPercent: 10, gainPercent: null });
    expect(
      body.data.coins.map((c: { symbol: string; percent: number }) => [c.symbol, c.percent])
    ).toEqual([
      ["ETH", 75],
      ["LINK", 25],
    ]);
    const said = JSON.stringify(body);
    for (const secret of [
      "My secret name",
      WALLET,
      id,
      portfolioId,
      "balance",
      "valueUsd",
      "8000",
    ]) {
      expect(said.toLowerCase()).not.toContain(secret.toLowerCase());
    }
    expect(Object.keys(body.data.coins[0]).sort()).toEqual([
      "change24h",
      "contract",
      "id",
      "name",
      "percent",
      "symbol",
    ]);
  });

  it("says how much it gained only when asked to", async () => {
    await prisma.purchase.create({
      data: {
        userId: id,
        portfolioId,
        contract: NATIVE,
        boughtOn: new Date("2026-01-05"),
        amount: 3,
        paidUsd: 3000,
      },
    });
    const { key } = await turnOn();
    expect((await look(key)).body.data.gainPercent).toBeNull();
    // The link stays the same when what it shows changes.
    expect(await turnOn(true)).toEqual({ key, showsGain: true });
    expect((await look(key)).body.data.gainPercent).toBe(100);
  });

  it("shows nothing once it is off, and a new one is another link", async () => {
    const { key } = await turnOn();
    await DELETE(request(path(portfolioId), undefined, "DELETE"));
    expect((await (await GET(request(path(portfolioId)))).json()).data).toBeNull();
    const off = await look(key);
    expect(off.status).toBe(404);
    // Nobody can tell a link that is off from one that never was.
    for (const wrong of ["x".repeat(32), "", null, { not: "" }, key.slice(1), portfolioId]) {
      expect(await look(wrong)).toEqual(off);
    }
    expect((await turnOn()).key).not.toBe(key);
  });

  it("keeps one portfolio and all of them apart", async () => {
    await prisma.portfolio.create({
      data: {
        userId: id,
        name: "Other",
        assets: { create: token(LINK, "LINK", `600${ETHER.slice(1)}`, 10) },
      },
    });
    const one = await turnOn();
    const all = await turnOn(false, "");
    expect(all.key).not.toBe(one.key);
    expect((await look(one.key)).body.data.coins[0]).toMatchObject({ symbol: "ETH", percent: 75 });
    expect((await look(all.key)).body.data.coins[0]).toMatchObject({ symbol: "LINK", percent: 57 });
    await prisma.portfolio.delete({ where: { id: portfolioId } });
    expect((await look(one.key)).status).toBe(404);
    expect((await look(all.key)).status).toBe(200);
  });

  it("is only for the owner to make, and locked in the database", async () => {
    const { key } = await turnOn();
    const [row] = await prisma.$queryRaw<
      { linkKey: string }[]
    >`SELECT "linkKey" FROM "PortfolioShare"`;
    expect(row.linkKey).toMatch(/^lock:/);
    expect(row.linkKey).not.toContain(key);
    const stranger = await prisma.user.create({ data: { email: "someone@example.com" } });
    session.user = { id: stranger.id, address: null, email: "someone@example.com", isDemo: false };
    for (const ask of [
      GET(request(path(portfolioId))),
      PUT(request(path(portfolioId), { showsGain: true }, "PUT")),
      DELETE(request(path(portfolioId), undefined, "DELETE")),
    ]) {
      expect((await ask).status).toBe(404);
    }
    expect((await look(key)).status).toBe(200);
  });

  it("still shows the last prices when there are no new ones", async () => {
    const { key } = await turnOn();
    await prisma.asset.updateMany({ data: { priceUpdatedAt: new Date(0) } });
    fake.state.pricesDown = true;
    expect((await look(key)).body.data.coins).toHaveLength(2);
  });
});
