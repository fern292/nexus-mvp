import { createECDH } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendNotification, WebPushError } from "web-push";

const session = vi.hoisted(() => ({ user: null as { id: string; isDemo: boolean } | null }));
vi.mock("web-push", async (original) => ({
  ...(await original<typeof import("web-push")>()),
  sendNotification: vi.fn(),
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import {
  DELETE as switchOff,
  GET as read,
  PATCH as choose,
  POST as switchOn,
} from "@/app/api/push/route";
import { checkAlerts } from "@/lib/alert-checker";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { deviceMark, MAX_DEVICES } from "@/lib/push";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

setUpTestWorld();

const send = vi.mocked(sendNotification);
const device = (name: string) => ({
  endpoint: `https://fcm.googleapis.com/fcm/send/${name}`,
  keys: {
    p256dh: createECDH("prime256v1").generateKeys().toString("base64url"),
    auth: Buffer.alloc(16, 7).toString("base64url"),
  },
});
const refuse = (status: number) => new WebPushError("No", status, {}, "", "");
const devices = async () => (await answer(read())).data.devices;
const sent = () =>
  send.mock.calls.map(([to, body]) => [
    to.endpoint.split("/").pop(),
    JSON.parse(String(body)).title,
  ]);

let userId: string;
beforeEach(async () => {
  vi.stubEnv("NEXTAUTH_SECRET", "a secret for tests");
  send.mockReset().mockResolvedValue({ statusCode: 201, body: "", headers: {} });
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
});

async function fireAlert() {
  fake.state.prices = { [LINK]: { usd: 11, change24h: 0 } };
  await prisma.alert.create({
    data: { userId, type: "PRICE_ABOVE", contract: LINK, name: "Chainlink", threshold: "10" },
  });
  expect((await checkAlerts(userId)).triggered).toHaveLength(1);
}

describe("alerts on a device", () => {
  it("start with one that shows it works, then come when an alert fires", async () => {
    await answer(switchOn(request("/", device("phone"))), 201);
    await answer(switchOn(request("/", device("laptop"))), 201);
    expect(await devices()).toContain(deviceMark(device("phone").endpoint));
    send.mockClear();
    await fireAlert();
    expect(sent().sort()).toEqual([
      ["laptop", "Chainlink is above $10.00"],
      ["phone", "Chainlink is above $10.00"],
    ]);

    await answer(switchOff(request("/", { endpoint: device("phone").endpoint }, "DELETE")));
    expect(await devices()).toEqual([deviceMark(device("laptop").endpoint)]);
  });

  it("come in the language of the device", async () => {
    await answer(switchOn(request("/", device("phone"))), 201);
    await answer(switchOn(request("/", device("laptop"))), 201);
    const { endpoint } = device("phone");
    await answer(choose(request("/", { endpoint, language: "tlh" }, "PATCH")), 400);
    await answer(choose(request("/", { endpoint, language: "es" }, "PATCH")));
    send.mockClear();
    await fireAlert();
    expect(sent().sort()).toEqual([
      ["laptop", "Chainlink is above $10.00"],
      ["phone", "Chainlink está por encima de $10.00"],
    ]);
  });

  it("don't say how much someone has, unless that device may", async () => {
    await answer(switchOn(request("/", device("phone"))), 201);
    await answer(switchOn(request("/", device("laptop"))), 201);
    const { endpoint } = device("laptop");
    await answer(choose(request("/", { endpoint, showsAmounts: "yes" }, "PATCH")), 400);
    await answer(choose(request("/", { endpoint, showsAmounts: true }, "PATCH")));
    const { data } = await answer(read());
    expect(data.showingAmounts).toEqual([deviceMark(endpoint)]);
    send.mockClear();
    await notify({ userId, title: "You have $1,000.00", message: "2.5 ETH arrived." });
    expect(sent().sort()).toEqual([
      ["laptop", "You have $1,000.00"],
      ["phone", "You have ••••"],
    ]);
    expect(send.mock.calls.map(([, body]) => JSON.parse(String(body)).message).sort()).toEqual([
      "2.5 ETH arrived.",
      "•••• ETH arrived.",
    ]);
    // Folioheron itself keeps the whole text.
    expect((await prisma.notification.findFirst())?.title).toBe("You have $1,000.00");
    // The next one to use the device chooses for themselves.
    await answer(switchOn(request("/", device("laptop"))), 201);
    expect((await answer(read())).data.showingAmounts).toEqual([]);
  });

  it("don't stand in the way of the alert in the app", async () => {
    await answer(switchOn(request("/", device("gone"))), 201);
    await answer(switchOn(request("/", device("busy"))), 201);
    send.mockImplementation(async ({ endpoint }) => {
      throw refuse(endpoint.endsWith("gone") ? 410 : 500);
    });
    await fireAlert();
    expect(await prisma.notification.count()).toBe(1);
    // One that was switched off in the browser is forgotten. One with trouble gets the next.
    expect(await devices()).toEqual([deviceMark(device("busy").endpoint)]);
  });

  it("aren't on when the first one can't be sent", async () => {
    send.mockRejectedValue(refuse(500));
    expect((await answer(switchOn(request("/", device("phone"))), 502)).error).toContain(
      "didn't take it"
    );
    expect(await devices()).toEqual([]);
  });

  it("go to whoever switched them on last, and stay their own", async () => {
    await answer(switchOn(request("/", device("shared"))), 201);
    const friend = await createUser("0x2222222222222222222222222222222222222222");
    session.user = { id: friend.id, isDemo: false };
    await answer(switchOff(request("/", { endpoint: device("shared").endpoint }, "DELETE")));
    expect(await prisma.pushDevice.count()).toBe(1);
    await answer(switchOn(request("/", device("shared"))), 201);
    expect(await devices()).toHaveLength(1);
    session.user = { id: userId, isDemo: false };
    expect(await devices()).toEqual([]);
  });

  it("have a limit, and refuse strange addresses and strangers", async () => {
    await prisma.pushDevice.createMany({
      data: Array.from({ length: MAX_DEVICES }, (_, i) => ({
        userId,
        endpoint: `old ${i}`,
        p256dh: "",
        auth: "",
        createdAt: new Date(2025, 0, i + 1),
      })),
    });
    await answer(switchOn(request("/", device("new"))), 201);
    expect(await devices()).toHaveLength(MAX_DEVICES);
    expect(await devices()).not.toContain(deviceMark("old 0"));

    const inside = { ...device("x"), endpoint: "https://localhost/admin" };
    await answer(switchOn(request("/", inside)), 400);
    session.user = null;
    await answer(read(), 401);
  });
});
