import { createHmac, timingSafeEqual } from "node:crypto";
import { appUrl } from "@/lib/config";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

/**
 * Alchemy calls Nexus when something moves in a wallet that is followed. That only says where to
 * look: what a wallet holds is still read from Ethereum, so a wrong message can't change it.
 */
const PATH = "/api/webhooks/alchemy";
const PAGE = 100;
const MAX_PER_CHANGE = 500;
const MAX_ADDRESSES = 5_000;
const MAX_WALLETS = 50;
/** An exchange's wallet moves all day, and would use up what Alchemy gives for free. */
const MAX_EVENTS_A_DAY = 200;
const DAY_SECONDS = 24 * 60 * 60;
/** Longer than a wallet has to wait between two syncs. */
const SECOND_LOOK_MS = 31_000;

const dashboardUrl = () => process.env.ALCHEMY_DASHBOARD_URL || "https://dashboard.alchemy.com";

/** Whether Alchemy says when coins move. Otherwise open pages have to keep looking. */
export const walletEventsEnabled = () =>
  Boolean(process.env.ALCHEMY_AUTH_TOKEN && process.env.ALCHEMY_WEBHOOK_SIGNING_KEY);

/** Whether a message was signed with the key that only Alchemy and this server have. */
export function isSigned(body: string, signature: string | null): boolean {
  const key = process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
  if (!key || !signature) return false;
  const expected = Buffer.from(createHmac("sha256", key).update(body, "utf8").digest("hex"));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export interface WalletEvent {
  id: string;
  addresses: string[];
}

/** The addresses in a message. Null when it is about something else. */
export function readEvent(body: string): WalletEvent | null {
  let message;
  try {
    message = JSON.parse(body);
  } catch {
    return null;
  }
  const activity = message?.event?.activity;
  if (
    message?.type !== "ADDRESS_ACTIVITY" ||
    message.event?.network !== "ETH_MAINNET" ||
    typeof message.id !== "string" ||
    !Array.isArray(activity)
  ) {
    return null;
  }
  const found = activity.flatMap((a) => [a?.fromAddress, a?.toAddress]);
  const addresses = found
    .filter((a): a is string => typeof a === "string" && /^0x[\da-f]{40}$/i.test(a))
    .map((a) => a.toLowerCase());
  return { id: message.id.slice(0, 200), addresses: [...new Set(addresses)] };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Read the wallets that something moved in. */
export async function syncMoved(addresses: string[], secondLookMs = SECOND_LOOK_MS) {
  const wallets = await prisma.wallet.findMany({
    where: {
      address: { in: addresses },
      lastSyncedAt: { not: null },
      user: { isDemo: false },
      portfolios: { some: { isSynced: true } },
    },
    take: MAX_WALLETS,
    select: { id: true, address: true },
  });
  let isTooBusy = false;
  for (const address of new Set(wallets.map((w) => w.address))) {
    const limits = { max: MAX_EVENTS_A_DAY, seconds: DAY_SECONDS };
    if (await allowAttempt("wallet-event", address, limits)) continue;
    const until = new Date(Date.now() + DAY_SECONDS * 1000);
    await prisma.quietAddress.upsert({
      where: { address },
      create: { address, until },
      update: { until },
    });
    isTooBusy = true;
  }
  if (isTooBusy) await watchWallets();

  const look = async (some: typeof wallets) => {
    const same: typeof wallets = [];
    for (const wallet of some) {
      const { status, added, updated, removed } = await syncWallet(wallet.id);
      if (status !== "success" || added + updated + removed === 0) same.push(wallet);
    }
    return same;
  };
  // The node that is asked can be a block behind, and a wallet that was only just read waits.
  const same = await look(wallets);
  if (same.length === 0) return;
  await wait(secondLookMs);
  await look(same);
}

async function dashboard<T>(path: string, init: { method?: string; body?: string } = {}) {
  const res = await fetch(`${dashboardUrl()}/api/${path}`, {
    ...init,
    headers: {
      "X-Alchemy-Token": process.env.ALCHEMY_AUTH_TOKEN!,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Alchemy's dashboard answered HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Make the list of addresses Alchemy watches the same as the wallets that are followed. */
export async function watchWallets(): Promise<void> {
  if (!walletEventsEnabled()) return;
  const { data: webhooks } = await dashboard<{ data: Array<{ id: string; webhook_url: string }> }>(
    "team-webhooks"
  );
  const webhook = webhooks.find((w) => w.webhook_url === `${appUrl()}${PATH}`);
  if (!webhook) throw new Error(`Alchemy has no webhook for ${appUrl()}${PATH}`);

  const watched = new Set<string>();
  let after: string | undefined;
  do {
    const params = new URLSearchParams({ webhook_id: webhook.id, limit: String(PAGE) });
    if (after) params.set("after", after);
    const page = await dashboard<{
      data: string[];
      pagination?: { cursors?: { after?: string } };
    }>(`webhook-addresses?${params}`);
    page.data.forEach((address) => watched.add(address.toLowerCase()));
    after = page.data.length > 0 ? page.pagination?.cursors?.after : undefined;
  } while (after && watched.size < 2 * MAX_ADDRESSES);

  await prisma.quietAddress.deleteMany({ where: { until: { lt: new Date() } } });
  const quiet = new Set((await prisma.quietAddress.findMany()).map((q) => q.address));
  const wallets = await prisma.wallet.findMany({
    // Demo visitors can follow any wallet, and are gone within a day.
    where: { user: { isDemo: false }, portfolios: { some: { isSynced: true } } },
    distinct: ["address"],
    orderBy: { address: "asc" },
    take: MAX_ADDRESSES,
    select: { address: true },
  });
  const wanted = new Set(wallets.map((w) => w.address).filter((a) => !quiet.has(a)));
  const add = [...wanted].filter((a) => !watched.has(a));
  const remove = [...watched].filter((a) => !wanted.has(a));
  for (let i = 0; i < Math.max(add.length, remove.length); i += MAX_PER_CHANGE) {
    await dashboard("update-webhook-addresses", {
      method: "PATCH",
      body: JSON.stringify({
        webhook_id: webhook.id,
        addresses_to_add: add.slice(i, i + MAX_PER_CHANGE),
        addresses_to_remove: remove.slice(i, i + MAX_PER_CHANGE),
      }),
    });
  }
}
