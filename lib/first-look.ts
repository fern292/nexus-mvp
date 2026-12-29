import { cache } from "react";
import { cookies } from "next/headers";
import { dehydrate, type DehydratedState, QueryClient } from "@tanstack/react-query";
import { logError } from "@/lib/log";

/** Whether the browser says that someone is signed in. It may turn out that they no longer are. */
export const hasSession = cache(async () =>
  (await cookies()).getAll().some(({ name }) => name.includes("next-auth.session-token"))
);

/** A page never waits longer than this for what it could also load by itself. */
const PATIENCE_MS = 2_000;

export interface Known {
  key: string[];
  read: () => Promise<unknown>;
  /** How old its `fetchedAt` may be for it not to be loaded again right away. */
  freshMs?: number;
}

/**
 * What a page open to all would load first, so that it is already in what the server sends. Search
 * engines and slow phones then have something to read. Someone signed in loads their own version.
 */
export async function firstLook(known: Known[]): Promise<DehydratedState | undefined> {
  if (await hasSession()) return undefined;
  const client = new QueryClient();
  await Promise.all(
    known.map(async ({ key, read, freshMs = 0 }) => {
      const data = await Promise.race([
        read().catch((err) => void logError("[first look] Failed:", err)),
        new Promise<undefined>((resolve) => setTimeout(resolve, PATIENCE_MS)),
      ]);
      if (data === undefined || data === null) return;
      // As the browser would get it, with dates as text.
      const sent = JSON.parse(JSON.stringify(data));
      const updatedAt = Date.now() - (sent.fetchedAt ?? 0) < freshMs ? Date.now() : 0;
      client.setQueryData(key, sent, { updatedAt });
    })
  );
  return dehydrate(client);
}
