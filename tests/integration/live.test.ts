import { createHmac } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as getPass } from "@/app/api/live/route";
import { PUT as changeSummary } from "@/app/api/summary/route";
import { topicOf } from "@/lib/live";
import { notify } from "@/lib/notify";
import { syncWallet } from "@/lib/portfolio";

setUpTestWorld();

let userId: string;
let walletId: string;
beforeEach(async () => {
  ({ id: userId, walletId } = await createUser());
  session.user = { id: userId, isDemo: false };
  process.env.ABLY_API_KEY = "app.key:secret";
});
afterEach(() => {
  delete process.env.ABLY_API_KEY;
});

const events = (count: number) =>
  vi.waitFor(() => {
    expect(fake.state.events).toHaveLength(count);
    return fake.state.events;
  });

it("gives a pass that can only listen to one's own account, for an hour", async () => {
  const { data } = await answer(getPass());
  const params = new URL(data.url).searchParams;
  const [head, claims, signature] = params.get("accessToken")!.split(".");
  const read = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
  expect(read(head)).toEqual({ typ: "JWT", alg: "HS256", kid: "app.key" });
  const { iat, exp, ...rest } = read(claims);
  expect(exp - iat).toBe(3600);
  expect(rest).toEqual({
    "x-ably-clientId": userId,
    "x-ably-capability": `{"user:${userId}":["subscribe"]}`,
  });
  expect(signature).toBe(
    createHmac("sha256", "secret").update(`${head}.${claims}`).digest("base64url")
  );
  expect(params.get("channels")).toBe(`user:${userId}`);

  await prisma.user.update({ where: { id: userId }, data: { isDemo: true } });
  session.user = { id: userId, isDemo: true };
  expect((await answer(getPass())).data).toBeNull();
  session.user = null;
  await answer(getPass(), 401);
});

it("does without when there is no key", async () => {
  delete process.env.ABLY_API_KEY;
  expect((await answer(getPass())).data).toBeNull();
  await notify({ userId, title: "Private", message: "Very" });
  expect(fake.state.events).toEqual([]);
});

it("says what kind of thing changed, and nothing about it", async () => {
  const headers = { "x-nexus-tab": "abc123" };
  const change = (zone: unknown, extra = {}) =>
    changeSummary(
      new NextRequest("https://nexus.test/api/summary", {
        method: "PUT",
        body: JSON.stringify({ zone }),
        headers: extra,
      })
    );
  await answer(change("Mars/Base", headers), 400);
  await answer(change(null, headers));
  const channel = `user:${userId}`;
  expect(await events(1)).toEqual([{ channel, name: "notifications", data: "abc123" }]);
  await answer(change(null, { "x-nexus-tab": "<script>" }));
  expect((await events(2))[1].data).toBe("");

  await notify({ userId, title: "Private", message: "Very" });
  expect((await events(3))[2]).toEqual({ channel, name: "notifications", data: "" });
});

it("tells about a sync only when something is different", async () => {
  fake.state.wallets[WALLET] = { eth: tokens(1), tokens: { [LINK]: tokens(10) } };
  fake.state.prices = { native: { usd: 1600, change24h: 0 }, [LINK]: { usd: 8, change24h: 0 } };
  await syncWallet(walletId);
  expect((await events(1))[0].name).toBe("holdings");
  await prisma.wallet.update({ where: { id: walletId }, data: { syncStartedAt: null } });
  await syncWallet(walletId);
  await new Promise((resolve) => setTimeout(resolve, 100));
  await events(1);
});

it("doesn't let a change fail when the service is away", async () => {
  process.env.ABLY_API_KEY = "app.key:wrong";
  await answer(changeSummary(request("/api/summary", { zone: null }, "PUT")));
  expect(fake.state.events).toEqual([]);
});

it("sorts requests by what they change", () => {
  expect(topicOf("GET", "/api/alerts")).toBeNull();
  expect(topicOf("POST", "/api/purchases/match")).toBeNull();
  expect(topicOf("DELETE", "/api/alerts/1")).toBe("notifications");
  expect(topicOf("PUT", "/api/targets/alert")).toBe("notifications");
  expect(topicOf("PUT", "/api/targets")).toBe("holdings");
  expect(topicOf("POST", "/api/purchases")).toBe("holdings");
});
