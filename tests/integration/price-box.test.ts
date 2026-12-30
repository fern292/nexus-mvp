import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/embed/[coin]/route";
import { boxPath, type PriceBox, readBox, readCoins } from "@/lib/price-box";
import { prisma } from "@/lib/prisma";
import { setUpTestWorld } from "../support/setup";

vi.mock("next/headers", () => ({
  headers: () => Promise.reject(new Error("The box is the same for everyone")),
  cookies: () => Promise.reject(new Error("The box is the same for everyone")),
}));

setUpTestWorld();

const coin = (id: string, more: object = {}) => ({
  id,
  contract: `coingecko:${id}`,
  symbol: id.slice(0, 3).toUpperCase(),
  name: id,
  isTop: true,
  rank: 1,
  price: 2,
  change24h: -1.5,
  ...more,
});
const open = (id: string, query = "") =>
  GET(new Request(`https://nexus.test/embed/${id}${query}`), {
    params: Promise.resolve({ coin: id }),
  });

describe("the price box", () => {
  beforeEach(async () => {
    const coins = [
      coin("bitcoin"),
      coin("someones-own", { isTop: false }),
      coin("evil", { name: `<script>alert(1)</script>"&`, symbol: "<b>", change24h: null }),
      coin("silent", { price: null }),
    ];
    const at = new Date();
    await prisma.marketData.createMany({
      data: [
        { key: "coins", data: coins, fetchedAt: at, startedAt: at },
        { key: "totals", data: {}, fetchedAt: at, startedAt: at },
      ],
    });
  });

  it("shows a price in the language asked for, and leads to the coin", async () => {
    const res = await open("bitcoin", "?lang=fr&look=dark");
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain('<html lang="fr">');
    expect(html).toContain(":root{color-scheme:dark}");
    expect(html).toContain("$2.00");
    expect(html).toContain("▼ -1.50%");
    expect(html).toContain('href="/market/bitcoin?via=price+box" target="_blank" rel="noopener"');
    expect(res.headers.get("cache-control")).toMatch(/^public/);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("shows several coins in the order asked for, each leading to its own page", async () => {
    const html = await (await open("silent,someones-own,nothing,bitcoin")).text();
    const links = [...html.matchAll(/href="([^"?]+)/g)].map(([, path]) => path);
    expect(links).toEqual(["/market/silent", "/market/bitcoin", "/market"]);
    expect(html).toContain("No price");
    expect(html).toContain("$2.00");
    const names = await (await open("evil,bitcoin")).text();
    expect(names).not.toMatch(/<script|<b>/);
  });

  it("may be shown by any website, and can't do anything there", async () => {
    const res = await open("bitcoin");
    const policy = res.headers.get("content-security-policy")!;
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("frame-ancestors *");
    expect(policy).not.toMatch(/script-src|unsafe|connect-src/);
    expect(await res.text()).not.toMatch(/<script|<form|\son\w+=| style="/);
  });

  it("never takes the name of a coin for a part of the page", async () => {
    const html = await (await open("evil")).text();
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;&quot;&amp;");
  });

  it("says so when there is no price or no such coin", async () => {
    expect(await (await open("silent")).text()).toContain("No price");
    for (const id of ["someones-own", "nothing", "<script>"]) {
      const res = await open(id);
      expect(res.status).toBe(404);
      expect(await res.text()).toContain("Coin not found");
      expect(res.headers.get("content-security-policy")).toContain("default-src 'none'");
    }
  });

  it("reads back what its address asks, and makes do with a wrong one", () => {
    const box = {
      coins: ["a&b", "c"],
      code: "EUR",
      language: "pt",
      look: "device",
    } satisfies PriceBox;
    const url = new URL(boxPath(box), "https://x.test");
    expect(url.pathname).toBe("/embed/a%26b,c");
    expect({ coins: readCoins("a%26b,c"), ...readBox(url.searchParams) }).toEqual(box);
    expect(readCoins("a%2Cb,,a,c,d,e,f")).toEqual(["a", "b", "c", "d", "e"]);
    expect(readCoins("%")).toEqual(["%"]);
    const wrong = new URLSearchParams({ currency: "XYZ", lang: "toString", look: "<style>" });
    expect(readBox(wrong)).toEqual({ code: "USD", language: "en", look: "light" });
  });
});
