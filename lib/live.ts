import { createHmac } from "node:crypto";
import { runAfter } from "@/lib/run-after";
import { logError } from "@/lib/log";

/**
 * Telling open pages that something changed, through Ably, as the servers Folioheron runs on can't keep
 * a connection open. An event only says what kind of thing it was. The page then asks Folioheron for
 * the rest, signed in as always, so nothing private passes through the service.
 */
export type LiveTopic = "holdings" | "notifications";

/** What a browser needs to listen to its own account, and nothing else, for an hour. */
export interface LivePass {
  url: string;
  expiresAt: number;
  /** Whether coins that move are heard of too, so that nobody has to look for them. */
  hearsWallets: boolean;
}

const PASS_SECONDS = 60 * 60;
const PUBLISH_TIMEOUT_MS = 3_000;

const baseUrl = () => process.env.LIVE_API_URL || "https://main.realtime.ably.net";
const channelOf = (userId: string) => `user:${userId}`;

function readKey() {
  const [name, secret] = (process.env.ABLY_API_KEY ?? "").trim().split(":");
  return name && secret ? { name, secret } : null;
}

/** Where pages connect to, for the policy that says where they may. Null without a key. */
export const liveOrigin = () => (readKey() ? new URL(baseUrl()).origin : null);

/** Null when there is no key, and pages look by themselves now and then. */
export function createPass(userId: string, hearsWallets = false): LivePass | null {
  const key = readKey();
  if (!key) return null;
  const channel = channelOf(userId);
  const issued = Math.floor(Date.now() / 1000);
  const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString("base64url");
  const content = [
    encode({ typ: "JWT", alg: "HS256", kid: key.name }),
    encode({
      iat: issued,
      exp: issued + PASS_SECONDS,
      // Ably counts people, by this. It is the account's own number, which says nothing by itself.
      "x-ably-clientId": userId,
      "x-ably-capability": JSON.stringify({ [channel]: ["subscribe"] }),
    }),
  ].join(".");
  const signature = createHmac("sha256", key.secret).update(content).digest("base64url");
  const params = new URLSearchParams({
    v: "1.2",
    channels: channel,
    accessToken: `${content}.${signature}`,
  });
  return {
    url: `${baseUrl()}/sse?${params}`,
    expiresAt: (issued + PASS_SECONDS) * 1000,
    hearsWallets,
  };
}

async function publish(key: string, userId: string, topic: LiveTopic, tab: string) {
  try {
    const res = await fetch(
      `${baseUrl()}/channels/${encodeURIComponent(channelOf(userId))}/messages?clientType=server`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(key).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: topic, data: tab }),
        cache: "no-store",
        signal: AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
      }
    );
    if (!res.ok) console.error(`[live] Ably answered HTTP ${res.status}`);
  } catch (err) {
    // Pages find out by themselves a little later.
    logError("[live] Failed:", err);
  }
}

/**
 * Tell someone's open pages that something changed. Nobody waits for it, and it never fails.
 * `tab` is the page that made the change, which knows already.
 */
export function announce(userId: string, topic: LiveTopic, tab = ""): void {
  const key = readKey();
  if (!key) return;
  runAfter(() => publish(`${key.name}:${key.secret}`, userId, topic, tab));
}

const QUIET = /^\/api\/(live|push|purchases\/match)(\/|$)/;
const ABOUT_NOTIFICATIONS =
  /^\/api\/(alerts|notifications|summary|settings|feedback|problems|targets\/alert|famous)(\/|$)/;

/** What a successful request changed for the person who made it. Null when that is nothing. */
export function topicOf(method: string, pathname: string): LiveTopic | null {
  if (method === "GET" || method === "HEAD" || QUIET.test(pathname)) return null;
  return ABOUT_NOTIFICATIONS.test(pathname) ? "notifications" : "holdings";
}

/** The page a request came from. Only passed on when it looks like one of ours. */
export function tabOf(request: Request): string {
  const tab = request.headers.get("x-nexus-tab") ?? "";
  return /^[\w-]{1,40}$/.test(tab) ? tab : "";
}
