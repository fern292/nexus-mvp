import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { hasSession } from "@/lib/first-look";
import { prisma } from "@/lib/prisma";
import { setUpTestWorld } from "../support/setup";

const jar = vi.hoisted(() => ({ names: [] as string[] }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => jar.names.map((name) => ({ name, value: "x" })) }),
}));

setUpTestWorld();

const coin = (id: string, isTop: boolean) => ({
  id,
  contract: `coingecko:${id}`,
  isTop,
  rank: id === "bitcoin" ? 1 : null,
});

describe("search engines", () => {
  it("get a list of the pages open to all, and only those", async () => {
    const coins = [
      coin("bitcoin", true),
      coin("solana", true),
      coin("a&b", true),
      coin("someones-own", false),
    ];
    await prisma.marketData.create({
      data: { key: "coins", data: coins, fetchedAt: new Date(), startedAt: new Date() },
    });
    const urls = (await sitemap()).map(({ url }) => new URL(url).pathname);
    expect(urls).toContain("/");
    expect(urls).toContain("/market/famous-wallets/tether");
    expect(urls).toContain("/market/big-moves");
    expect(urls).toContain("/market/today");
    expect(urls).toContain("/guides/what-is-a-stablecoin");
    expect(urls).toContain("/guides/crypto-words");
    expect(urls.filter((u) => u.startsWith("/guides/crypto-taxes-in-"))).toHaveLength(9);
    expect(urls).toContain("/market/bitcoin");
    expect(urls).toContain("/market/a%26b");
    expect(urls.filter((u) => u.startsWith("/market/convert/"))).toHaveLength(6);
    expect(urls).toContain("/market/convert/bitcoin-to-eur");
    expect(urls).toContain("/market/what-if");
    expect(urls.filter((u) => u.startsWith("/market/what-if/"))).toEqual([
      "/market/what-if/bitcoin",
    ]);
    expect(urls).toContain("/market/buying-regularly");
    expect(urls).toContain("/market/profit");
    expect(urls).toContain("/market/price-box");
    expect(urls).toContain("/market/fees");
    expect(urls).toContain("/market/stablecoins");
    expect(urls).toContain("/market/records");
    expect(urls).toContain("/market/check-address");
    expect(urls).toContain("/market/scam-check");
    expect(urls).toContain("/market/safety-checklist");
    expect(urls).toContain("/market/practice");
    expect(urls).toContain("/guides/learn-crypto");
    expect(urls).toContain("/guides/quiz");
    expect(urls).toContain("/market/calendar");
    expect(urls).toContain("/market/how-bumpy");
    expect(urls).toContain("/market/mood");
    expect(urls).toContain("/market/bitcoin-share");
    expect(urls).toContain("/market/new-names");
    expect(urls).toContain("/market/exchange-fees");
    for (const page of [
      ...["check-website", "get-paid", "how-much", "what-is-this-transaction", "which-wallet"],
      ...["move-off-exchange", "wrong-address", "scammed"],
      ...["could-i-sell", "still-alive", "wallet-asks", "free-coins", "test-my-backup"],
      ...["change-network", "coin-dropped", "crypto-atm", "unstake"],
      ...["lost-device", "too-good", "send-abroad", "stuck-payment", "inherited"],
      ...["met-online", "account-locked", "moving-abroad", "give-to-charity", "crypto-card"],
      ...["divorce", "paid-in-crypto", "retirement", "is-it-insured", "secure-my-accounts"],
      ...["real-message", "tax-letter", "exchange-bankrupt", "give-to-family", "take-crypto"],
      ...["trust-exchange", "family-scam", "borrowed-trading", "order-types", "buy-with-crypto"],
    ]) {
      expect(urls).toContain(`/market/${page}`);
    }
    expect(urls).toContain("/guides/what-happens-to-my-coins-if-i-die");
    expect(urls).toContain("/market/bitcoin-funds");
    expect(urls).toContain("/market/mining");
    expect(urls).toContain("/market/on-this-day");
    expect(urls).toContain("/market/live-off-coins");
    expect(urls).toContain("/market/halving");
    expect(urls).toContain("/market/staking");
    expect(urls).toContain("/market/loan");
    expect(urls).toContain("/tools");
    expect(urls).toContain("/market/coins-to-come");
    expect(urls).toContain("/market/bitcoin-months");
    expect(urls).toContain("/market/how-bumpy/bitcoin");
    expect(urls.filter((u) => u.startsWith("/market/as-large-as"))).toEqual([
      "/market/as-large-as",
      "/market/as-large-as/bitcoin/solana",
    ]);
    expect(urls).toContain("/market/buying-regularly/bitcoin");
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
