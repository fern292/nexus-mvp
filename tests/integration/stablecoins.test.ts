import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/stablecoins/route";
import { type StableCoins, standingOf } from "@/lib/stable-list";
import { storedStablecoins } from "@/lib/stablecoins";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async () =>
  (await answer(GET(request("/api/market/stablecoins")))) as unknown as StableCoins;

it("lists the dollar coins among the largest, with how low they went", async () => {
  expect(await storedStablecoins()).toBeNull();
  const { data } = await read();
  // The largest first, without the one that isn't in the list.
  expect(data.map((c) => [c.id, c.price])).toEqual([
    ["filler-1", 1],
    ["filler-2", 1.01],
    ["filler-4", 1.03],
  ]);
  expect(data[0].lowest).toBeCloseTo(0.9, 3);
  // Too new to have a week.
  expect(data[1].lowest).toBeNull();
  const calls = fake.state.marketCalls;
  expect((await storedStablecoins())?.data).toEqual(data);
  await read();
  expect(fake.state.marketCalls).toBe(calls);
});

it.each([
  [1, "at"],
  [0.995, "at"],
  [1.005, "at"],
  [0.9949, "near"],
  [0.99, "near"],
  [1.01, "near"],
  [0.9899, "away"],
  [0.0031, "away"],
  [1.02, "away"],
])("says of %d that it is %s", (price, standing) => expect(standingOf(price)).toBe(standing));
