import { QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { refreshHoldings } from "@/lib/client-api";

it("loads again what someone has, and leaves the slow facts about coins alone", async () => {
  const client = new QueryClient();
  const coin = "/api/market/coins/bitcoin";
  const again = [
    ["/api/market/coins", "bitcoin"],
    ["/api/portfolios"],
    ["/api/assets/summary"],
    ["/api/market/picks"],
  ];
  const left = [
    ["/api/market"],
    ["/api/market/trends"],
    ["/api/market/categories", "gaming"],
    [coin, "details"],
    [coin, "history", "7d"],
  ];
  for (const key of [...again, ...left]) client.setQueryData(key, {});

  await refreshHoldings(client);

  const isStale = (key: string[]) => client.getQueryState(key)?.isInvalidated;
  expect(again.map(isStale)).toEqual(again.map(() => true));
  expect(left.map(isStale)).toEqual(left.map(() => false));
});
