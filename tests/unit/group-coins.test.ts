import { expect, it } from "vitest";
import { groupCoins } from "@/lib/group-coins";

const at = (contract: string, balance: string, valueUsd: number | null, decimals = 2) => ({
  contract,
  balance,
  valueUsd,
  decimals,
});

it("adds up a coin wherever it is", () => {
  const [eth, other] = groupCoins([at("a", "100", 1), at("b", "5", 9), at("a", "300", 3)]);
  expect(eth).toMatchObject({ contract: "a", balance: "400", valueUsd: 4 });
  expect(eth.places.map((p) => p.balance)).toEqual(["300", "100"]);
  expect(other).toMatchObject({ contract: "b", balance: "5", valueUsd: 9 });
  expect(other.places).toHaveLength(1);
});

it("keeps amounts exact when the decimals differ", () => {
  const huge = "123456789012345678901234567890";
  const [coin] = groupCoins([at("a", huge, null, 18), at("a", "1", null, 6)]);
  expect(coin.decimals).toBe(18);
  expect(coin.balance).toBe("123456789012345679901234567890");
  expect(coin.valueUsd).toBeNull();
});

it("counts what has a price when a part has none", () => {
  const [coin] = groupCoins([at("a", "900", null), at("a", "1", 2)]);
  expect(coin).toMatchObject({ balance: "901", valueUsd: 2 });
  expect(coin.places[0].valueUsd).toBe(2);
});
