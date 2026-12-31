import { expect, it } from "vitest";
import { isKeeper, KEEPERS, workOutKept } from "@/lib/where-kept";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";

const place = (
  id: string,
  name: string | null,
  keeper: keyof typeof KEEPERS | null,
  usd: number
) => ({
  id,
  name,
  keeper,
  totalUsd: usd,
});

it("adds up what is where, and takes two portfolios at one exchange together", () => {
  const kept = workOutKept([
    place("a", "Kraken", "exchange", 100),
    place("b", "Coinbase", "exchange", 150),
    place("c", " coinbase", "exchange", 50),
    place("d", null, "device", 600),
    place("e", null, null, 100),
  ]);
  expect(kept).toMatchObject({
    totalUsd: 1000,
    exchange: { usd: 300, percent: 30 },
    app: { usd: 0, percent: 0 },
    device: { usd: 600, percent: 60 },
    unsaid: { usd: 100, percent: 10 },
  });
  expect(kept.exchanges).toEqual([
    { id: "b", name: "Coinbase", usd: 200, percent: 20 },
    { id: "a", name: "Kraken", usd: 100, percent: 10 },
  ]);
});

it("keeps places without a name apart, and can do without prices", () => {
  const kept = workOutKept([place("a", null, "exchange", 0), place("b", null, "exchange", 0)]);
  expect(kept.exchanges).toHaveLength(2);
  expect(kept.exchange.percent).toBe(0);
});

it("only takes answers it knows", () => {
  expect(isKeeper("device")).toBe(true);
  for (const value of ["toString", "", null, 1]) expect(isKeeper(value)).toBe(false);
});

it("has its answers in every language", () => {
  for (const words of [es, pt, fr]) {
    for (const text of Object.values(KEEPERS)) expect(words).toHaveProperty([text]);
  }
});
