"use client";

import { useSession } from "next-auth/react";
import { useTr } from "@/components/Language";
import { secondaryButton } from "@/components/ui";
import { type Summary, useApi } from "@/lib/client-api";

/** Fills in what someone's own coins are worth, for whoever is signed in and has some. */
export function OwnTotal({ onUse }: { onUse: (totalUsd: number) => void }) {
  const tr = useTr();
  const isSignedIn = useSession().status === "authenticated";
  const { data } = useApi<Summary>("/api/dashboard/summary", isSignedIn);
  // What is covered on every page isn't written in a field either.
  if (!isSignedIn || !data || data.totalUsd <= 0 || tr.isHidden) return null;
  return (
    <button onClick={() => onUse(data.totalUsd)} className={secondaryButton}>
      {tr("Use the total of my portfolio")}
    </button>
  );
}
