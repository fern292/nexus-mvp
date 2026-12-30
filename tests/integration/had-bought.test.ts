import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/coins/[id]/since/route";
import { forgetRates } from "@/lib/exchange-rates";
import { forgetMarket } from "@/lib/market-data";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();
beforeEach(() => {
  forgetMarket();
  forgetRates();
  fake.state.prices = { "coingecko:bitcoin": { usd: 50_000, change24h: 0 } };
});

const today = () => new Date().toISOString().slice(0, 10);
const ask = async (query: Record<string, string>, id = "bitcoin", status = 200) =>
  (
    await answer(
      GET(request(`/?${new URLSearchParams(query)}`), { params: Promise.resolve({ id }) }),
      status
    )
  ).data;

it("tells anyone what a coin cost on a day, now and in between", async () => {
  const { coin, since, missing } = await ask({ day: "2021-01-31" });
  expect(missing).toBeNull();
  expect(coin).toMatchObject({ id: "bitcoin", name: "Bitcoin" });
  // Everything but the last days cost half as much here.
  expect(since.then).toEqual({ day: "2021-01-31", usd: 25_000, perUsd: 1 });
  expect(since.now).toMatchObject({ day: today(), perUsd: 1 });
  expect(since.between[0]).toEqual(since.then);
  expect(since.between.length).toBeGreaterThan(30);
  expect(since.between.length).toBeLessThanOrEqual(60);
});

it("uses the exchange rate of each day", async () => {
  const { since } = await ask({ day: "2021-01-31", currency: "EUR" });
  expect(since.then.perUsd).toBe(0.8);
  expect(since.now.perUsd).toBe(0.9);
  expect((await ask({ day: "2015-01-31", currency: "EUR" })).since.then.perUsd).toBe(0.5);
  // Nobody publishes daily rates of this one here.
  expect(await ask({ day: "2021-01-31", currency: "ZMW" })).toMatchObject({
    since: null,
    missing: "rate",
  });
});

it("answers for today too, and refuses days and coins that aren't there", async () => {
  const { since } = await ask({ day: today() });
  expect(since.then).toEqual(since.now);
  expect(since.between).toEqual([]);
  await ask({ day: "2021-02-30" }, "bitcoin", 400);
  await ask({ day: "2008-12-31" }, "bitcoin", 400);
  await ask({}, "bitcoin", 400);
  await ask({ day: "2021-01-31" }, "no-such-coin", 404);
});

it("says so when the price service is away", async () => {
  fake.state.pricesDown = true;
  await ask({ day: "2021-01-31" }, "bitcoin", 502);
});

it("says so when nobody recorded a price", async () => {
  fake.state.prices = {};
  expect(await ask({ day: "2021-01-31" })).toMatchObject({ since: null, missing: "price" });
});
