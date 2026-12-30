"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CONVERTER } from "@/lib/convert";
import { sourceOf, VIA } from "@/lib/visit-sources";

/** Whether this page was reached from somewhere else, and not by reloading it or going back. */
function cameFromElsewhere(): boolean {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry && entry.type !== "navigate") return false;
  return !document.referrer || new URL(document.referrer).host !== window.location.host;
}

/**
 * Tells the server that a page was opened, so that its owner knows which ones are used. Nothing is
 * stored in the browser, and nothing is sent that tells one visitor from another. Of where they came
 * from, only the name of a well-known website goes along.
 */
export function CountPage() {
  const path = usePathname();
  // Its address changes with every coin and currency someone picks, on what is still one page.
  const page = path.startsWith(`${CONVERTER}/`) ? CONVERTER : path;
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === page) return;
    const isVisit = last.current === null && cameFromElsewhere();
    last.current = page;
    const { search, hash } = window.location;
    const source = isVisit ? sourceOf(document.referrer, search) : undefined;
    const rest = new URLSearchParams(search);
    if (rest.has(VIA)) {
      // It has done its work, and shouldn't go along when someone copies the address.
      rest.delete(VIA);
      const query = rest.size > 0 ? `?${rest}` : "";
      window.history.replaceState(null, "", `${window.location.pathname}${query}${hash}`);
    }
    fetch("/api/visits/count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, isVisit, source }),
      // Also when they are already on their way to the next page.
      keepalive: true,
    }).catch(() => undefined);
  }, [page]);
  return null;
}
