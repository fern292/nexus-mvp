import { expect, it } from "vitest";
import { BACKUP_RULES, WAYS } from "@/lib/backup-test";
import type { CoinDetails } from "@/lib/coin-details";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { FREE_CASES, VERDICTS } from "@/lib/free-coin";
import { pt } from "@/lib/pt";
import { couldSell } from "@/lib/sell-all";
import { fallOf, readSigns, verdictOf } from "@/lib/still-alive";
import { ASKS, RISKS } from "@/lib/wallet-asks";

it("compares what someone has with what is traded in a day", () => {
  // $1,000 of $1 million.
  expect(couldSell(10, 100, 1_000_000)).toEqual({ ease: "easy", share: 0.001, days: 1 });
  // Exactly at the limit is still one day.
  expect(couldSell(100, 100, 1_000_000)).toMatchObject({ ease: "easy", days: 1 });
  expect(couldSell(500, 100, 1_000_000)).toMatchObject({ ease: "parts", days: 5 });
  expect(couldSell(5_000, 100, 1_000_000)).toMatchObject({ ease: "slow", days: 50 });
  expect(couldSell(20_000, 100, 1_000_000)).toMatchObject({ ease: "hard", days: 200 });
});

it("doesn't guess when nothing is known, and says so when nothing is traded", () => {
  expect(couldSell(1, null, 1_000).ease).toBe("unknown");
  expect(couldSell(1, 5, null).ease).toBe("unknown");
  expect(couldSell(1, 5, 0)).toEqual({ ease: "hard", share: null, days: null });
});

const details: CoinDetails = {
  about: [],
  categories: [],
  links: [
    { label: "Website", url: "https://example.com" },
    { label: "Source code", url: "https://example.com/code" },
  ],
  contracts: [],
  high: { price: 100, at: "2021-11-25T00:00:00Z" },
  low: null,
  dilutedValue: null,
  maxSupply: null,
};
const busy = { price: 50, volume24h: 9e6, marketCap: 9e8 };

it("sees whether a coin is alive", () => {
  expect(verdictOf(readSigns(busy, details))).toBe("alive");
  // One warning alone means little, such as code that isn't public.
  expect(verdictOf(readSigns(busy, { ...details, links: [details.links[0]] }))).toBe("alive");
  // Far below its record, and small.
  const small = { price: 1, volume24h: 9e6, marketCap: 5e5 };
  expect(verdictOf(readSigns(small, details))).toBe("doubtful");
  expect(verdictOf(readSigns({ ...busy, volume24h: 300 }, details))).toBe("dead");
  expect(verdictOf(readSigns({ ...busy, volume24h: null }, details))).toBe("unknown");
});

it("doesn't hold it against a coin when its details can't be read now", () => {
  expect(readSigns(busy, null).map((s) => s.id)).toEqual(["traded", "size"]);
  expect(verdictOf(readSigns(busy, null))).toBe("alive");
});

it("measures the fall from the record", () => {
  expect(fallOf(25, details.high)).toBe(0.75);
  expect(fallOf(120, details.high)).toBe(0);
  expect(fallOf(null, details.high)).toBeNull();
  expect(fallOf(5, null)).toBeNull();
});

it("never says yes to giving away a recovery phrase", () => {
  const phrase = ASKS.find((a) => a.id === "phrase");
  expect(phrase).toMatchObject({ risk: "never" });
  expect(phrase?.yes).toBeUndefined();
  expect(FREE_CASES.find((c) => c.id === "words")?.verdict).toBe("scam");
});

it("has the texts of these lists in every language", () => {
  const texts = [
    ...ASKS.flatMap((a) => [a.text, a.means, a.no, ...(a.yes ? [a.yes] : [])]),
    ...Object.values(RISKS),
    ...FREE_CASES.flatMap((c) => [c.text, c.answer, ...c.steps]),
    ...Object.values(VERDICTS),
    ...[...ASKS, ...FREE_CASES].flatMap((x) => (x.link ? [x.link.label] : [])),
    ...WAYS.flatMap((w) => [w.text, ...w.steps]),
    ...BACKUP_RULES,
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});
