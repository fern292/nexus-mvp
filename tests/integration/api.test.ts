import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, fake, LINK, tokens, useTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as deleteAlert, PUT as updateAlert } from "@/app/api/alerts/[id]/route";
import { POST as createAlert } from "@/app/api/alerts/route";
import { GET as listAssets } from "@/app/api/assets/route";
import { GET as cron } from "@/app/api/cron/alerts/route";
import { GET as getSettings, PUT as saveSettings } from "@/app/api/settings/route";
import { DELETE as removeWallet } from "@/app/api/wallets/[id]/route";
import { GET as listWallets, POST as addWallet } from "@/app/api/wallets/route";

useTestWorld();
beforeEach(() => {
  session.user = null;
});

const FRIEND = "0x4444444444444444444444444444444444444444";
const request = (path: string, body?: unknown) =>
  new NextRequest(`https://nexus.test${path}`, {
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });

async function signIn() {
  const user = await createUser();
  session.user = { id: user.id, isDemo: false };
  return user;
}

it("turns away anyone who isn't signed in, or whose account is gone", async () => {
  expect((await listWallets()).status).toBe(401);
  session.user = { id: "deleted", isDemo: false };
  expect((await listWallets()).status).toBe(401);
  expect((await cron(request("/api/cron/alerts"))).status).toBe(401);
});

describe("wallets", () => {
  it("follows another address, reads it, and stops following it", async () => {
    const user = await signIn();
    fake.state.wallets[FRIEND] = { eth: tokens(1), tokens: {} };
    fake.state.prices = { native: { usd: 1600, change24h: 0 } };

    const added = await addWallet(request("/api/wallets", { address: FRIEND, label: "Friend" }));
    expect(added.status).toBe(201);
    const { data } = await (await listWallets()).json();
    expect(data).toHaveLength(2);
    expect(data[1]).toMatchObject({ label: "Friend", isPrimary: false, valueUsd: 1600 });

    const again = await addWallet(
      request("/api/wallets", { address: FRIEND.toUpperCase().replace("0X", "0x") })
    );
    expect(again.status).toBe(409);

    const remove = (id: string) => removeWallet(request("/"), { params: { id } });
    expect((await remove(user.walletId)).status).toBe(400);
    expect((await remove(data[1].id)).status).toBe(200);
    expect(await prisma.asset.count()).toBe(0);
  });

  it("explains itself when the address isn't one", async () => {
    await signIn();
    const res = await addWallet(request("/api/wallets", { address: "0x123" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("Ethereum address");
  });
});

describe("other people's things", () => {
  it("can't be read, watched, changed or removed", async () => {
    const other = await createUser(FRIEND);
    const asset = await prisma.asset.create({
      data: { walletId: other.walletId, contract: LINK, balance: "5", symbol: "LINK" },
    });
    const alert = await prisma.alert.create({
      data: { userId: other.id, type: "PRICE_ABOVE", assetId: asset.id, threshold: "1" },
    });
    await createUser(WALLET).then((me) => (session.user = { id: me.id, isDemo: false }));

    const list = await listAssets(request(`/api/assets?walletId=${other.walletId}`));
    expect((await list.json()).data).toEqual([]);
    const watch = { type: "PRICE_ABOVE", assetId: asset.id, threshold: "1" };
    expect((await createAlert(request("/api/alerts", watch))).status).toBe(404);
    const params = { params: { id: alert.id } };
    expect((await updateAlert(request("/", { isActive: false }), params)).status).toBe(404);
    expect((await deleteAlert(request("/"), params)).status).toBe(404);
    const wallet = { params: { id: other.walletId } };
    expect((await removeWallet(request("/"), wallet)).status).toBe(404);
  });
});

describe("settings", () => {
  it("keeps the Discord webhook secret and refuses other addresses", async () => {
    await signIn();
    const save = (discordWebhookUrl: string) =>
      saveSettings(request("/api/settings", { discordWebhookUrl }));
    expect((await save("https://example.com/hook")).status).toBe(400);
    expect((await save("https://discord.com/api/webhooks/1/secret")).status).toBe(200);
    const text = await (await getSettings()).text();
    expect(text).toContain('"hasDiscord":true');
    expect(text).not.toContain("secret");
  });
});
