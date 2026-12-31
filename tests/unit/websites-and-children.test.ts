import { describe, expect, it } from "vitest";
import { isOneOff, readWebsite } from "@/lib/check-website";
import { leftOf, readChildren, tooMuch, worthOf } from "@/lib/children";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { coinsFor, inUnits, WAYS } from "@/lib/get-paid";
import { adviseOn } from "@/lib/how-much";
import { OFFICIAL } from "@/lib/official-sites";
import { pt } from "@/lib/pt";

const read = (text: string) => {
  const reading = readWebsite(text);
  if (reading?.state !== "read") throw new Error(`${text}: ${reading?.state}`);
  return reading;
};
/** Whom an address looks like, and how. */
const alike = (text: string) => {
  const { alike } = read(text);
  return alike && [alike.site.name, alike.trick];
};

describe("the address of a website", () => {
  it("is known on the official list, also with something in front or behind", () => {
    for (const { name, sites } of OFFICIAL) {
      for (const site of sites) {
        expect(read(`https://www.${site}/login?x=1`).official?.name, site).toBe(name);
      }
    }
    expect(read("HTTPS://Support.Ledger.com./").official?.name).toBe("Ledger");
    expect(read("accounts.binance.com:443/en").official?.name).toBe("Binance");
    expect(read("no-reply@mail.coinbase.com")).toMatchObject({
      isEmail: true,
      official: { name: "Coinbase" },
    });
  });

  it("is on the list once, in small letters and without www", () => {
    const sites = OFFICIAL.flatMap((o) => o.sites);
    expect(new Set(sites).size).toBe(sites.length);
    for (const site of sites) expect(site).toMatch(/^(?!www\.)[a-z\d-]+(\.[a-z]+)+$/);
  });

  it.each([
    ["https://coinbase.com.verify-login.io/", "Coinbase", "front"],
    ["https://coinbase.com@evil.example.com/login", "Coinbase", "at"],
    ["coinbase.com@evil.com", "Coinbase", "at"],
    ["binnance.com", "Binance", "spelling"],
    ["c0inbase.com", "Coinbase", "spelling"],
    ["metarnask.io", "MetaMask", "spelling"],
    ["https://metamąsk.io", "MetaMask", "spelling"],
    // The first letter is Russian.
    ["https://соinbase.com", "Coinbase", "spelling"],
    ["coinbase-login.com", "Coinbase", "name"],
    ["mycoinbasewallet.net", "Coinbase", "name"],
    ["trezor.com.co", "Trezor", "name"],
    ["bybitlogin.com", "Bybit", "name"],
    ["ledger-live.app", "Ledger", "name"],
    ["support@kraken-help.com", "Kraken", "name"],
  ])("only looks like it in %s", (text, name, trick) => {
    expect(read(text).official).toBeNull();
    expect(alike(text)).toEqual([name, trick]);
  });

  it("isn't taken for another when it only has something in common", () => {
    for (const honest of [
      "finance.yahoo.com",
      "finance.com",
      "investigate.com",
      "lemonde.fr",
      "wikipedia.org",
      "mexcellent.com",
      "bitcoinmagazine.com",
      "crypto-news.org",
      "budget.com",
      "vetoroma.it",
      "nytimes.com",
    ]) {
      expect(alike(honest), honest).toBeNull();
      expect(read(honest).official, honest).toBeNull();
    }
  });

  it("says who owns it", () => {
    expect(read("coinbase.com.verify-login.io").owner).toBe("verify-login.io");
    expect(read("a.b.example.com.br").owner).toBe("example.com.br");
    expect(read("my-page.webflow.io")).toMatchObject({ owner: "my-page.webflow.io", isFree: true });
    expect(read("bit.ly/abc").isShort).toBe(true);
    expect(read("http://192.168.10.4/coinbase.com")).toMatchObject({
      isNumber: true,
      alike: null,
    });
    expect(read("https://münchen.de")).toMatchObject({ hasOddLetters: true, alike: null });
  });

  it("is refused when it is something else", () => {
    expect(readWebsite("  ")).toBeNull();
    for (const text of ["hello", "is this real", "ftp://coinbase.com", "javascript:alert(1)"]) {
      expect(readWebsite(text)?.state, text).toBe("unknown");
    }
    expect(readWebsite("https://%zz@evil.com")?.state).toBe("read");
    expect(readWebsite("abandon ".repeat(11) + "about")?.state).toBe("secret");
  });

  it("finds one wrong letter", () => {
    expect(isOneOff("kraken", "kraken")).toBe(false);
    expect(isOneOff("krakne", "kraken")).toBe(true);
    expect(isOneOff("krakenn", "kraken")).toBe(true);
    expect(isOneOff("krken", "kraken")).toBe(true);
    expect(isOneOff("krokon", "kraken")).toBe(false);
  });
});

describe("a payment request", () => {
  const to = "0x52908400098527886E0F7030069857D2E4169EE7";
  const way = (kind: keyof typeof WAYS, id: string) => WAYS[kind]!.find((w) => w.id === id)!;

  it("has a link that wallets understand", () => {
    expect(way("bitcoin", "bitcoin").link!("bc1q", "0.0015")).toBe("bitcoin:bc1q?amount=0.0015");
    expect(way("ethereum", "base-ETH").link!(to, "0.05")).toBe(
      `ethereum:${to}@8453?value=50000000000000000`
    );
    expect(way("ethereum", "ethereum-USDC").link!(to, "12.5")).toBe(
      `ethereum:0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48@1/transfer?address=${to}&uint256=12500000`
    );
    // Binance's copy has more digits than the coin itself.
    expect(way("ethereum", "bsc-USDT").link!(to, "1")).toMatch(/uint256=1000000000000000000$/);
    expect(way("solana", "solana-USDC").link!("So1", "3")).toMatch(/^solana:So1\?amount=3&spl-t/);
    expect(way("tron", "tron-usdt").link).toBeNull();
  });

  it("offers each coin once on each network", () => {
    for (const ways of Object.values(WAYS)) {
      expect(new Set(ways.map((w) => w.id)).size).toBe(ways.length);
      expect(new Set(ways.map((w) => `${w.symbol} ${w.network}`)).size).toBe(ways.length);
    }
  });

  it("keeps the digits that count", () => {
    const btc = { decimals: 8, isDollar: false };
    expect(coinsFor(100 / 64_321, btc)).toBe("0.0015547");
    expect(coinsFor(0.000012345678, btc)).toBe("0.00001235");
    expect(coinsFor(1234.5678, btc)).toBe("1234.57");
    expect(coinsFor(100, btc)).toBe("100");
    expect(coinsFor(100, { decimals: 6, isDollar: true })).toBe("100");
    expect(coinsFor(19.999, { decimals: 6, isDollar: true })).toBe("20");
    expect(coinsFor(1e-10, btc)).toBeNull();
    expect(coinsFor(0, btc)).toBeNull();
    expect(inUnits("0.0015", 8)).toBe("150000");
    expect(inUnits("1200", 18)).toBe(`1200${"0".repeat(18)}`);
  });
});

describe("how much to put in", () => {
  const means = { monthly: 2_000, savings: 20_000, soon: 4_000, crypto: 0, hasDebts: false };

  it("is a small part of what is left over", () => {
    expect(adviseOn(means)).toMatchObject({ state: "some", free: 10_000, more: 300, lost: 240 });
    expect(adviseOn({ ...means, crypto: 100 })).toMatchObject({ free: 10_100, more: 203 });
  });

  it("is nothing with debts, or without anything put aside", () => {
    expect(adviseOn({ ...means, hasDebts: true })).toEqual({ state: "debts" });
    expect(adviseOn({ ...means, savings: 7_000 })).toEqual({ state: "cushion", missing: 3_000 });
    expect(adviseOn({ ...means, savings: 10_000 })).toEqual({ state: "cushion", missing: 0 });
  });

  it("is nothing more for whoever has enough", () => {
    expect(adviseOn({ ...means, crypto: 10_000 })).toEqual({
      state: "enough",
      percent: 50,
      most: 1_000,
    });
  });
});

describe("coins for children", () => {
  const btc = { contract: "coin:bitcoin", id: "bitcoin", symbol: "BTC", name: "Bitcoin" };
  const share = (amount: number) => ({
    ...{ id: `s${amount}`, coin: btc, amount, thenUsd: amount * 100, day: "2026-12-31" },
  });
  const children = [
    { id: "a", nickname: "Bean", shares: [share(1), share(2)] },
    { id: "b", nickname: "Star", shares: [share(3)] },
  ];
  const held = (amount: number) => [{ coin: btc, amount, priceUsd: 150 }];

  it("are kept as text, and anything odd is left out", () => {
    expect(readChildren(JSON.stringify(children))).toEqual(children);
    expect(readChildren(null)).toEqual([]);
    expect(readChildren("{")).toEqual([]);
    expect(readChildren("[null, 3, {}]")).toEqual([]);
    const odd = [{ ...children[0], shares: [share(1), { ...share(2), amount: "2" }, null] }];
    expect(readChildren(JSON.stringify(odd))[0].shares).toEqual([share(1)]);
  });

  it("grow with the price", () => {
    expect(worthOf(children[0], held(10))).toMatchObject({ thenUsd: 300, nowUsd: 450 });
    expect(worthOf(children[0], [])).toMatchObject({
      nowUsd: 300,
      rows: [{ nowUsd: null }, { nowUsd: null }],
    });
  });

  it("can't be more than there are", () => {
    expect(leftOf(held(10), children)[0].amount).toBe(4);
    expect(leftOf(held(6), children)).toEqual([]);
    expect(tooMuch(held(6), children)).toEqual([]);
    expect(tooMuch(held(5), children)).toEqual([{ coin: btc, amount: 6, has: 5 }]);
  });
});

it("has the headings of the list in every language", () => {
  for (const words of [es, pt, fr]) {
    for (const heading of ["Exchanges", "Wallets", "Others"]) expect(words).toHaveProperty(heading);
  }
});
