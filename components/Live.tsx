"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { api, refreshHoldings, refreshNotifications } from "@/lib/client-api";
import { isInUse } from "@/lib/in-use";
import type { LivePass, LiveTopic } from "@/lib/live";
import { listen } from "@/lib/live-client";

/** Changes that come together, such as a sync and what it set off, are loaded once. */
const TOGETHER_MS = 400;

/** Loads again what changed somewhere else, as soon as it did. Shows nothing. */
export function Live() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    const waiting = new Set<LiveTopic>();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      timer = undefined;
      // Nobody looks at a page that was left open. It catches up when someone is back at it.
      const refetchType = isInUse() ? "active" : "none";
      if (waiting.has("holdings")) {
        void refreshHoldings(queryClient, refetchType);
        // Coins are worth hearing about while looking at another tab.
        if (refetchType === "none") {
          void queryClient.refetchQueries({ queryKey: ["/api/arrivals"], exact: true });
        }
      } else void refreshNotifications(queryClient, refetchType);
      waiting.clear();
    };
    const onChange = (topic: LiveTopic) => {
      waiting.add(topic);
      timer ??= setTimeout(refresh, TOGETHER_MS);
    };
    const stop = listen({
      getPass: async () => (await api<{ data: LivePass | null }>("/api/live")).data,
      onChange,
      onGap: () => {
        onChange("notifications");
        void queryClient.refetchQueries({ queryKey: ["/api/arrivals"], exact: true });
      },
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [queryClient, userId]);

  return null;
}
