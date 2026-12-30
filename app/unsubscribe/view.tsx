"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useTr } from "@/components/Language";
import { cardClass, linkClass, Notice } from "@/components/ui";
import { api } from "@/lib/client-api";

/** Pressing the link in an email is enough, so this asks nothing more. */
export function UnsubscribeView({ token }: { token: string }) {
  const tr = useTr();
  const stop = useMutation({
    mutationFn: () =>
      api<{ kind: "news" | "alerts" }>(
        `/api/newsletter/unsubscribe?u=${encodeURIComponent(token)}`,
        "POST"
      ),
  });
  const { mutate } = stop;
  const hasAsked = useRef(false);
  useEffect(() => {
    if (hasAsked.current) return;
    hasAsked.current = true;
    mutate();
  }, [mutate]);

  return (
    <div className="mx-auto max-w-xl space-y-5 text-lg">
      <h1 className="text-3xl font-semibold tracking-tight">{tr("Emails from Folioheron")}</h1>
      {stop.error ? (
        <Notice tone="error">{tr.any(stop.error.message)}</Notice>
      ) : (
        <div role="status" className={`${cardClass} space-y-3 p-6`}>
          {stop.isSuccess ? (
            <>
              <p className="font-semibold">
                {stop.data.kind === "alerts"
                  ? tr(
                      "Done. You won't get alerts by email any more. They are still in Folioheron."
                    )
                  : tr("Done. You won't get any more news from us.")}
              </p>
              <p className="text-soft">
                {tr.rich(
                  "Your account stays as it is. If you change your mind, switch it on again in <0>Settings</0>.",
                  (s) => (
                    <Link href="/settings" className={linkClass}>
                      {s}
                    </Link>
                  )
                )}
              </p>
            </>
          ) : (
            <p>{tr("One moment...")}</p>
          )}
        </div>
      )}
    </div>
  );
}
