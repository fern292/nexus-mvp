import { beforeEach, expect, it } from "vitest";
import { forgetRates, getCurrency } from "@/lib/exchange-rates";
import { prisma } from "@/lib/prisma";
import { fake, setUpTestWorld } from "../support/setup";

setUpTestWorld();
beforeEach(forgetRates);

const HOUR = 60 * 60 * 1000;
const age = (hours: number) => {
  const then = new Date(Date.now() - hours * HOUR);
  forgetRates();
  return prisma.marketData.update({
    where: { key: "rates" },
    data: { fetchedAt: then, startedAt: then },
  });
};

it("says what a dollar is worth, and keeps the last rates for a while", async () => {
  expect(await getCurrency("USD")).toEqual({ code: "USD", perUsd: 1 });
  expect(await prisma.marketData.count({ where: { key: "rates" } })).toBe(0);
  expect(await getCurrency("EUR")).toEqual({ code: "EUR", perUsd: 0.9 });
  expect(await getCurrency("MXN")).toEqual({ code: "MXN", perUsd: 20 });
  // The service has no rate for this one here.
  expect((await getCurrency("JPY")).code).toBe("USD");

  fake.state.ratesDown = true;
  await age(5);
  expect((await getCurrency("EUR")).perUsd).toBe(0.9);
  // Too old to go by.
  await age(80);
  expect((await getCurrency("EUR")).code).toBe("USD");
  fake.state.ratesDown = false;
  await age(80);
  expect((await getCurrency("EUR")).perUsd).toBe(0.9);
});

it("shows amounts in dollars when there never was a rate", async () => {
  fake.state.ratesDown = true;
  expect((await getCurrency("EUR")).code).toBe("USD");
});
