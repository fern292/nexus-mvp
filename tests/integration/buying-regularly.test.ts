import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/coins/[id]/regular/route";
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

const ask = async (query: Record<string, string>, id = "bitcoin", status = 200) =>
  (
    await answer(
      GET(request(`/?${new URLSearchParams({ every: "month", years: "1", ...query })}`), {
        params: Promise.resolve({ id }),
      }),
      status
    )
  ).data;

it("tells anyone what buying a coin again and again would have made", async () => {
  const { coin, result, missing } = await ask({});
  expect(missing).toBeNull();
  expect(coin).toMatchObject({ id: "bitcoin", name: "Bitcoin" });
  expect(result).toMatchObject({ times: 13, paid: 13 });
  // Everything but the last days cost half as much as on those days here.
  expect(result.once / result.paid).toBeGreaterThan(1.9);
  expect(result.worth).toBeLessThan(result.once);
  expect(result.worth).toBeGreaterThan(result.paid);
  expect((await ask({ every: "week", years: "10" })).result.times).toBeGreaterThan(520);
});

it("buys at the exchange rate of each day", async () => {
  const [dollars, euros] = [(await ask({})).result, (await ask({ currency: "EUR" })).result];
  // A dollar was €0.80 then and is €0.90 now, so all bought before today gained that much more.
  expect(euros.once / dollars.once).toBeCloseTo(0.9 / 0.8, 5);
  expect(await ask({ currency: "ZMW" })).toMatchObject({ result: null, missing: "rate" });
});

it("refuses what can't be asked, and says when prices aren't known", async () => {
  await ask({ every: "day" }, "bitcoin", 400);
  await ask({ years: "4" }, "bitcoin", 400);
  await ask({}, "no-such-coin", 404);
  fake.state.prices = {};
  expect(await ask({})).toMatchObject({ result: null, missing: "price" });
  fake.state.pricesDown = true;
  await ask({}, "bitcoin", 502);
});
