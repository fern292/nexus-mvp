import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/rates/route";
import { forgetRates } from "@/lib/exchange-rates";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async () => (await answer(GET(request("/api/market/rates")))).data;

it("tells anyone how much of each currency a dollar is", async () => {
  forgetRates();
  expect(await read()).toEqual({ USD: 1, EUR: 0.9, MXN: 20, CLP: 1000 });
});

it("still knows the dollar when there are no rates", async () => {
  forgetRates();
  fake.state.ratesDown = true;
  expect(await read()).toEqual({ USD: 1 });
});
