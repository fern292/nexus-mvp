import { beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deleteOldVisits } from "@/lib/visits";
import { answer, request } from "../support/http";
import { createUser, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address?: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

import { GET } from "@/app/api/visits/route";
import { POST } from "@/app/api/visits/count/route";

setUpTestWorld();

const CHROME = "Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari/537.36";
async function open(page: unknown, isVisit: unknown = false, agent = CHROME, source?: unknown) {
  const res = await POST(
    new NextRequest("https://nexus.test/api/visits/count", {
      method: "POST",
      body: JSON.stringify({ page, isVisit, source }),
      headers: { "user-agent": agent, "x-forwarded-for": "203.0.113.7" },
    })
  );
  expect(res.status).toBe(204);
}
const counted = async () =>
  Object.fromEntries((await prisma.pageCount.findMany()).map((p) => [p.page, [p.views, p.visits]]));

beforeEach(async () => {
  session.user = null;
  const coin = (id: string, isTop: boolean) => ({ id, contract: `coingecko:${id}`, isTop });
  await prisma.marketData.create({
    data: {
      key: "coins",
      data: [coin("bitcoin", true), coin("someones-own", false)],
      fetchedAt: new Date(),
      startedAt: new Date(),
    },
  });
});

it("counts pages, and once for each time someone comes from elsewhere", async () => {
  await open("/", true);
  await open("/market");
  await open("/market/bitcoin", "yes");
  await Promise.all([open("/", true), open("/"), open("/")]);
  expect(await counted()).toEqual({ "/": [4, 2], "/market": [1, 0], "/market/bitcoin": [1, 0] });
});

it("doesn't write down which coin someone has or added, or an address that isn't a page", async () => {
  await open("/portfolio/0x514910771af9ca656af840dff83e8264ecf986ca");
  await open("/portfolio/bitcoin");
  await open("/market/someones-own");
  await open("/market/0x514910771af9ca656af840dff83e8264ecf986ca");
  await open("/market/famous-wallets/tether");
  await open("/market/convert/bitcoin-to-eur");
  await open("/market/convert");
  await open("/market/what-if/bitcoin");
  await open("/market/buying-regularly/bitcoin");
  await open("/market/profit");
  await open("/market/as-large-as/bitcoin/ethereum");
  await open("/shared");
  for (const page of ["/wp-admin", "/market/famous-wallets/me", "/market/%", "/x@y.com", 5, null]) {
    await open(page);
  }
  expect(await counted()).toEqual({
    "/portfolio/a-coin": [2, 0],
    "/market/another-coin": [2, 0],
    "/market/convert": [2, 0],
    "/market/what-if": [1, 0],
    "/market/buying-regularly": [1, 0],
    "/market/profit": [1, 0],
    "/market/as-large-as": [1, 0],
    "/shared": [1, 0],
    "/market/famous-wallets/tether": [1, 0],
  });
});

it("keeps nothing about who it was", async () => {
  const { id } = await createUser();
  session.user = { id, isDemo: false };
  await open("/portfolio", true);
  // The day, the page and two numbers. Anything more here has to be on the privacy page too.
  expect(Object.keys(Prisma.PageCountScalarFieldEnum).sort()).toEqual([
    "day",
    "page",
    "views",
    "visits",
  ]);
  expect(Object.keys(Prisma.SourceCountScalarFieldEnum).sort()).toEqual([
    "day",
    "source",
    "visits",
  ]);
  const [row] = await prisma.pageCount.findMany();
  expect(row.day.toISOString()).toMatch(/T00:00:00\.000Z$/);
  expect(JSON.stringify(row)).not.toMatch(new RegExp(`${id}|203\\.0|Chrome`));
});

it("leaves out programs and the owner, who is the only one to see it", async () => {
  await open("/", true, "Googlebot/2.1");
  await open("/", true, "HeadlessChrome/140");
  await open("/", true, "");
  await answer(GET(request("/")), 401);
  const { id } = await createUser();
  session.user = { id, isDemo: false };
  await open("/", true);
  await answer(GET(request("/")), 404);
  vi.stubEnv("OWNER_ADDRESS", WALLET);
  await open("/market", true);
  expect(await counted()).toEqual({ "/": [1, 1] });

  const { data } = await answer(GET(request("/?days=30")));
  expect(data.days).toHaveLength(30);
  expect(data.days[29]).toEqual({
    day: new Date().toISOString().slice(0, 10),
    views: 1,
    visits: 1,
  });
  expect(data.pages).toEqual([{ page: "/", views: 1, visits: 1 }]);
  expect((await answer(GET(request("/?days=5000")))).data.days).toHaveLength(7);
  vi.unstubAllEnvs();
});

it("forgets what is more than a year old", async () => {
  const day = new Date("2020-01-01");
  await prisma.pageCount.create({ data: { day, page: "/", views: 5 } });
  await prisma.sourceCount.create({ data: { day, source: "Google", visits: 5 } });
  await open("/");
  await deleteOldVisits();
  expect(await counted()).toEqual({ "/": [1, 0] });
  expect(await prisma.sourceCount.count()).toBe(0);
});

it("counts where visits come from, by the names it knows itself", async () => {
  await open("/", true, CHROME, "Google");
  await open("/market", true, CHROME, "Google");
  await open("/market", true, CHROME, "Unknown");
  // The next page of the same visit, a made-up name, and a program.
  await open("/market", false, CHROME, "Google");
  for (const source of ["https://someones-own.example", "Buy now", 5, null, {}]) {
    await open("/", true, CHROME, source);
  }
  await open("/", true, "Googlebot/2.1", "Google");
  const { id } = await createUser();
  session.user = { id, isDemo: false };
  vi.stubEnv("OWNER_ADDRESS", WALLET);
  await open("/", true, CHROME, "Facebook");
  const { data } = await answer(GET(request("/")));
  vi.unstubAllEnvs();
  expect(data.sources).toEqual([
    { source: "Google", visits: 2 },
    { source: "Unknown", visits: 1 },
  ]);
});
