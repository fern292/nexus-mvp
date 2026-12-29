import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { hasSession } from "@/lib/first-look";
import { forgetMarket } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";

const jar = vi.hoisted(() => ({ names: [] as string[] }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => jar.names.map((name) => ({ name, value: "x" })) }),
}));

const coin = (id: string, isTop: boolean) => ({ id, contract: `coingecko:${id}`, isTop });

describe("search engines", () => {
  it("get a list of the pages open to all, and only those", async () => {
    forgetMarket();
    const coins = [coin("bitcoin", true), coin("a&b", true), coin("someones-own", false)];
    const row = { data: coins, fetchedAt: new Date(), startedAt: new Date() };
    await prisma.marketData.upsert({
      where: { key: "coins" },
      create: { key: "coins", ...row },
      update: row,
    });
    const urls = (await sitemap()).map(({ url }) => new URL(url).pathname);
    expect(urls).toContain("/");
    expect(urls).toContain("/market/famous-wallets/tether");
    expect(urls).toContain("/market/bitcoin");
    expect(urls).toContain("/market/a%26b");
    expect(urls.join()).not.toMatch(/someones-own|portfolio|alerts|settings/);
    expect(new Set(urls).size).toBe(urls.length);
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/);
  });
});

it("knows a visitor who can't be signed in, also when the session is in parts", async () => {
  jar.names = ["nexus-language"];
  expect(await hasSession()).toBe(false);
  jar.names = ["__Secure-next-auth.session-token.0"];
  expect(await hasSession()).toBe(true);
});
