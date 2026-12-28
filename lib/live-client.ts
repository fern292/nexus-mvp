import type { LivePass, LiveTopic } from "@/lib/live";

/** Tells this page apart from others of the same person, which hear about what it changes. */
export const TAB = Math.random().toString(36).slice(2);

const RENEW_BEFORE_MS = 2 * 60_000;
const FIRST_RETRY_MS = 2_000;
const MAX_RETRY_MS = 5 * 60_000;
/** A connection that lasted this long was a good one, so the next try is soon again. */
const STABLE_MS = 30_000;

let connected = false;
/** Whether changes are being heard as they happen. */
export const isLive = () => connected;

let wallets = false;
/** Whether coins that move are heard of as well. */
export const hearsWallets = () => connected && wallets;

interface Listener {
  getPass: () => Promise<LivePass | null>;
  onChange: (topic: LiveTopic) => void;
  /** After it was cut off or connected again, as something can have been missed. */
  onGap: () => void;
}

/** Listen for changes until the returned function is called. Connects again by itself. */
export function listen({ getPass, onChange, onGap }: Listener): () => void {
  let source: EventSource | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let retryMs = FIRST_RETRY_MS;
  let isStopped = false;
  let round = 0;
  let hasOpened = false;

  const later = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(connect, ms);
  };
  const drop = () => {
    source?.close();
    source = null;
    const wasLive = connected;
    connected = false;
    if (wasLive) onGap();
  };
  const retry = () => {
    // Not all at the same moment, when the service was away for everyone.
    later(retryMs * (0.5 + Math.random()));
    retryMs = Math.min(MAX_RETRY_MS, retryMs * 2);
  };

  async function connect() {
    const mine = ++round;
    clearTimeout(timer);
    let pass: LivePass | null;
    try {
      pass = await getPass();
    } catch {
      if (!isStopped && mine === round) retry();
      return;
    }
    if (isStopped || mine !== round || !pass) return;
    const opened = new EventSource(pass.url);
    const old = source;
    source = opened;
    let openedAt = 0;
    opened.onopen = () => {
      // The old one is only let go now, so that nothing falls in between.
      old?.close();
      openedAt = Date.now();
      wallets = pass.hearsWallets;
      if (!connected) {
        connected = true;
        if (hasOpened) onGap();
        hasOpened = true;
      }
      later(Math.max(FIRST_RETRY_MS, pass.expiresAt - Date.now() - RENEW_BEFORE_MS));
    };
    opened.onmessage = ({ data }) => {
      try {
        const { name, data: tab } = JSON.parse(data) as { name?: string; data?: string };
        if (tab === TAB) return;
        if (name === "holdings" || name === "notifications") onChange(name);
      } catch {
        // Not one of ours.
      }
    };
    // A lost connection, and also what the service says about a pass that ran out. The address has
    // the pass in it, so the browser's own way of connecting again would keep using the old one.
    opened.onerror = () => {
      old?.close();
      opened.close();
      if (source !== opened) return;
      drop();
      if (openedAt && Date.now() - openedAt > STABLE_MS) retryMs = FIRST_RETRY_MS;
      retry();
    };
  }

  const onOnline = () => {
    if (!connected) later(0);
  };
  window.addEventListener("online", onOnline);
  void connect();
  return () => {
    isStopped = true;
    clearTimeout(timer);
    window.removeEventListener("online", onOnline);
    source?.close();
    connected = false;
  };
}
