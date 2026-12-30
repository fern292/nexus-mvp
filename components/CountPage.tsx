"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Whether this page was reached from somewhere else, and not by reloading it or going back. */
function cameFromElsewhere(): boolean {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry && entry.type !== "navigate") return false;
  return !document.referrer || new URL(document.referrer).host !== window.location.host;
}

/**
 * Tells the server that a page was opened, so that its owner knows which ones are used. Nothing is
 * stored in the browser, and nothing is sent that tells one visitor from another.
 */
export function CountPage() {
  const page = usePathname();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === page) return;
    const isVisit = last.current === null && cameFromElsewhere();
    last.current = page;
    fetch("/api/visits/count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, isVisit }),
      // Also when they are already on their way to the next page.
      keepalive: true,
    }).catch(() => undefined);
  }, [page]);
  return null;
}
