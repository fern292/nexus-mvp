"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cardClass, Notice, PageHeader, secondaryButton, Skeleton } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatRelativeTime } from "@/lib/format";

interface Problems {
  data: Array<{
    key: string;
    title: string;
    detail: string;
    count: number;
    since: string;
    lastAt: string;
  }>;
  lastCheckAt: string | null;
}

/** The regular check runs every 15 minutes, so after an hour something is wrong with it. */
const LATE_MS = 60 * 60 * 1000;

/** What went wrong in Folioheron itself. The server only answers the owner. */
export function ProblemsView() {
  const queryClient = useQueryClient();
  const { data, error, dataUpdatedAt } = useApi<Problems>("/api/problems");
  const clear = useMutation({
    mutationFn: () => api("/api/problems", "DELETE"),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const isLate =
    data && (!data.lastCheckAt || dataUpdatedAt - Date.parse(data.lastCheckAt) > LATE_MS);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Problems"
        subtitle="What went wrong in Folioheron. Only its owner can see it."
      >
        {Boolean(data?.data.length) && (
          <button
            onClick={() => clear.mutate()}
            disabled={clear.isPending}
            className={secondaryButton}
          >
            Clear the list
          </button>
        )}
      </PageHeader>
      {error && !data && (
        <Notice tone="info">
          {errorMessage(error) === "Not found"
            ? "Only the owner of this Folioheron can see its problems."
            : errorMessage(error)}
        </Notice>
      )}
      {clear.error && <Notice tone="error">{errorMessage(clear.error)}</Notice>}
      {!data && !error && <Skeleton className="h-40" />}
      {data && (
        <>
          <Notice tone={isLate ? "warning" : "info"}>
            {data.lastCheckAt
              ? `The regular check of prices and alerts last ran ${formatRelativeTime(data.lastCheckAt)}.`
              : "The regular check of prices and alerts hasn't run yet."}
            {isLate && " It should run every 15 minutes, so look at your scheduling service."}
          </Notice>
          {data.data.length === 0 ? (
            <div className={`${cardClass} p-8 text-center text-mute`}>
              Nothing went wrong lately. When something does, you get a notification.
            </div>
          ) : (
            <ul className="space-y-3">
              {data.data.map((p) => (
                <li key={p.key} className={`${cardClass} p-5`}>
                  <p className="font-semibold">{p.title}</p>
                  <p className="mt-1 text-[0.9375rem] text-mute">
                    {p.count === 1
                      ? `Once, ${formatRelativeTime(p.lastAt)}`
                      : `${p.count} times, the last ${formatRelativeTime(p.lastAt)}`}
                  </p>
                  <p className="mt-3 rounded-xl bg-ground p-3 text-sm text-soft [overflow-wrap:anywhere]">
                    {p.detail}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
