import { WATCHED_USER } from "@/lib/demo-week";
import { createHmac, timingSafeEqual } from "node:crypto";
import { appUrl, oldUrl } from "@/lib/config";
import { ETHEREUM, isEthereumAddress, NETWORKS, type Network } from "@/lib/networks";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

/**
 * Alchemy calls Folioheron when something moves in a wallet that is followed. That only says where to
 * look: what a wallet holds is still read from the network, so a wrong message can't change it.
 *
 * Every network that Alchemy tells about has a webhook of its own. The one for Ethereum is made by hand, and its signing key
 * is in the environment. Folioheron makes the others, and asks Alchemy for their keys when it needs them.
 */
const PATH = "/api/webhooks/alchemy";
/** Alchemy can't change the address of a webhook, so after a move they keep calling the old one. */
const hookUrl = () => `${oldUrl() ?? appUrl()}${PATH}`;
const PAGE = 100;
const MAX_PER_CHANGE = 500;
const MAX_ADDRESSES = 5_000;
const MAX_WALLETS = 50;
/** An exchange's wallet moves all day, and would use up what Alchemy gives for free. */
const MAX_EVENTS_A_DAY = 200;
const DAY_SECONDS = 24 * 60 * 60;
/** Longer than a wallet has to wait between two syncs. */
const SECOND_LOOK_MS = 31_000;
/** How long to go without asking Alchemy for its signing keys again. */
const KEYS_FOR_MS = 60_000;
const TRY_AGAIN_SECONDS = 10 * 60;

const WATCHED_NETWORKS = new Set(NETWORKS.flatMap((network) => network.webhook ?? []));

const dashboardUrl = () => process.env.ALCHEMY_DASHBOARD_URL || "https://dashboard.alchemy.com";

/** Whether Alchemy says when coins move. Otherwise open pages have to keep looking. */
export const walletEventsEnabled = () =>
  Boolean(process.env.ALCHEMY_AUTH_TOKEN && process.env.ALCHEMY_WEBHOOK_SIGNING_KEY);

function matches(key: string, body: string, signature: string): boolean {
  const expected = Buffer.from(createHmac("sha256", key).update(body, "utf8").digest("hex"));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** The keys of the webhooks Folioheron made. Only kept in memory, and never written down. */
let otherKeys: { keys: string[]; readAt: number } | null = null;

/** Whether a message was signed with a key that only Alchemy and this server have. */
export async function isSigned(body: string, signature: string | null): Promise<boolean> {
  const key = process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
  if (!key || !signature || !/^[\da-f]{64}$/.test(signature)) return false;
  const fits = (k: string) => matches(k, body, signature);
  if (fits(key) || otherKeys?.keys.some(fits)) return true;
  // Anyone can send something with a wrong signature, so that rarely leads to a question.
  if (otherKeys && Date.now() - otherKeys.readAt < KEYS_FOR_MS) return false;
  otherKeys = { keys: otherKeys?.keys ?? [], readAt: Date.now() };
  const keys = (await ownWebhooks()).flatMap((w) => w.signing_key || []);
  otherKeys = { keys, readAt: Date.now() };
  return keys.some(fits);
}

/** For tests, which start over with other webhooks. */
export const forgetKeys = () => void (otherKeys = null);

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
    !WATCHED_NETWORKS.has(message.event?.network) ||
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
      user: WATCHED_USER,
      // The pretend wallet of a demo isn't on any network.
      sample: null,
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

interface Webhook {
  id: string;
  network?: string;
  webhook_url: string;
  signing_key?: string;
}

/** The webhooks that call this site. The same account can have others. */
async function ownWebhooks(): Promise<Webhook[]> {
  const { data } = await dashboard<{ data: Webhook[] }>("team-webhooks");
  return data.filter((w) => w.webhook_url === hookUrl());
}

async function watchedBy(webhook: Webhook): Promise<Set<string>> {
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
  return watched;
}

/** Have one network's webhook watch these addresses and no others. */
async function watchOn(network: Network, webhook: Webhook | undefined, wanted: Set<string>) {
  let watched: Set<string>;
  if (webhook) watched = await watchedBy(webhook);
  else {
    if (network === ETHEREUM) throw new Error(`Alchemy has no webhook for ${hookUrl()}`);
    // Alchemy wants an address to begin with.
    if (wanted.size === 0) return;
    // Two at the same time would each make one.
    const limits = { max: 1, seconds: TRY_AGAIN_SECONDS };
    if (!(await allowAttempt("webhook-setup", network.key, limits))) return;
    const first = [...wanted].slice(0, MAX_PER_CHANGE);
    const made = await dashboard<{ data: Webhook }>("create-webhook", {
      method: "POST",
      body: JSON.stringify({
        network: network.webhook,
        webhook_type: "ADDRESS_ACTIVITY",
        webhook_url: hookUrl(),
        name: `Folioheron ${network.name}`,
        addresses: first,
      }),
    });
    webhook = made.data;
    watched = new Set(first);
  }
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

/** Make the lists of addresses Alchemy watches the same as the wallets that are followed. */
export async function watchWallets(): Promise<void> {
  if (!walletEventsEnabled()) return;
  const webhooks = await ownWebhooks();
  await prisma.quietAddress.deleteMany({ where: { until: { lt: new Date() } } });
  const quiet = new Set((await prisma.quietAddress.findMany()).map((q) => q.address));
  const wallets = await prisma.wallet.findMany({
    where: {
      user: WATCHED_USER,
      // The pretend wallet of a demo isn't on any network.
      sample: null,
      portfolios: { some: { isSynced: true } },
    },
    distinct: ["address"],
    orderBy: { createdAt: "asc" },
    select: { address: true },
  });
  const followed = wallets.map((w) => w.address).filter(isEthereumAddress);
  const wanted = new Set(followed.slice(0, MAX_ADDRESSES).filter((a) => !quiet.has(a)));
  // Trouble with one network is no reason to leave the others as they are.
  const told = NETWORKS.filter((network) => network.webhook !== null);
  const results = await Promise.allSettled(
    told.map((network) => {
      const name = network.webhook;
      const webhook = webhooks.find((w) => (w.network ?? ETHEREUM.webhook) === name);
      return watchOn(network, webhook, wanted);
    })
  );
  const failed = results.flatMap((result, i) =>
    result.status === "rejected" ? `${told[i].name}: ${(result.reason as Error).message}` : []
  );
  if (failed.length > 0) throw new Error(failed.join("; "));
}
