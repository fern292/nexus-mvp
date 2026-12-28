import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { writeProblem } from "@/lib/problems";
import { createUser, setUpTestWorld, WALLET } from "../support/setup";

type User = { id: string; address: string; isDemo: boolean };
const session = vi.hoisted(() => ({ user: null as null | User }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as clear, GET as list, POST as report } from "@/app/api/problems/route";

setUpTestWorld();
beforeEach(() => {
  vi.stubEnv("OWNER_ADDRESS", WALLET);
});
afterEach(() => vi.unstubAllEnvs());

const VISITOR = "0x4444444444444444444444444444444444444444";
const HOUR = 60 * 60 * 1000;
const start = Date.parse("2026-12-28T12:00:00Z");
const happens = (what: string, hours: number) =>
  writeProblem({ key: what, what, detail: "Error: no", count: 1 }, new Date(start + hours * HOUR));
const told = (userId: string) => prisma.notification.count({ where: { userId } });

it("tells the owner about a mistake in Folioheron once a day, and nobody else", async () => {
  const owner = await createUser();
  const visitor = await createUser(VISITOR);
  await happens("[api]", 0);
  await happens("[api]", 1);
  expect(await told(owner.id)).toBe(1);
  await happens("[api]", 25);
  expect(await told(owner.id)).toBe(2);
  expect(await told(visitor.id)).toBe(0);
});

it("only tells about a service that is away when it lasts", async () => {
  const owner = await createUser();
  for (const hours of [0, 0.1, 0.2, 0.3, 0.4]) await happens("[prices] Failed:", hours);
  expect(await told(owner.id)).toBe(0);
  // It was back for hours, so this is a new time.
  await happens("[prices] Failed:", 10);
  expect(await prisma.problem.findFirst()).toMatchObject({ count: 1 });
  for (const hours of [10.2, 10.4, 10.6, 10.8]) await happens("[prices] Failed:", hours);
  expect(await told(owner.id)).toBe(0);
  await happens("[prices] Failed:", 11.1);
  expect(await told(owner.id)).toBe(1);
});

it("notes a broken page without who saw it, and only shows it to the owner", async () => {
  const visitor = await createUser(VISITOR);
  const owner = await createUser();
  session.user = { id: visitor.id, address: VISITOR, isDemo: false };
  const body = JSON.stringify({ message: `No ${VISITOR} here`, page: "/market/some-coin" });
  const request = new NextRequest("https://nexus.test/api/problems", { method: "POST", body });
  expect((await report(request)).status).toBe(201);
  await vi.waitFor(async () => expect(await prisma.problem.count()).toBe(1));
  expect((await list()).status).toBe(404);
  expect((await clear()).status).toBe(404);

  session.user = { id: owner.id, address: WALLET, isDemo: false };
  const { data } = await (await list()).json();
  expect(data).toMatchObject([
    {
      title: "A page stopped working for a visitor",
      detail: "[browser] Error on /market: No <0x> here",
      count: 1,
    },
  ]);
  expect(JSON.stringify(await prisma.problem.findMany())).not.toMatch(/4444|some-coin/);
  expect((await clear()).status).toBe(200);
  expect(await prisma.problem.count()).toBe(0);
});
