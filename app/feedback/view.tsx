"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MOODS } from "@/components/FeedbackButton";
import {
  cardClass,
  Notice,
  PageHeader,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi, type Feedback, type Mood } from "@/lib/client-api";
import { formatRelativeTime } from "@/lib/format";

const MOOD_CLASS: Record<Mood, string> = { GOOD: "text-gain", OKAY: "text-soft", BAD: "text-loss" };

/** What demo visitors wrote. The server only answers the owner. */
export function FeedbackView() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, error } = useApi<{
    data: Feedback[];
    total: number;
    unread: number;
    pages: number;
  }>(`/api/feedback?page=${page}`);
  const change = useMutation({
    mutationFn: (id?: string) =>
      id ? api(`/api/feedback/${id}`, "DELETE") : api("/api/feedback", "PUT"),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  if (error && !data) {
    return (
      <div className="space-y-5">
        <PageHeader title="Feedback" subtitle="What people say about the demo" />
        <Notice tone="info">
          {errorMessage(error) === "Not found"
            ? "Only the owner of this Folioheron can read feedback."
            : errorMessage(error)}
        </Notice>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Feedback" subtitle="What people say about the demo. Only you can see it.">
        {Boolean(data?.unread) && (
          <button
            onClick={() => change.mutate(undefined)}
            disabled={change.isPending}
            className={secondaryButton}
          >
            Mark all as read
          </button>
        )}
      </PageHeader>
      {change.error && <Notice tone="error">{errorMessage(change.error)}</Notice>}
      {!data ? (
        <Skeleton className="h-40" />
      ) : data.data.length === 0 ? (
        <div className={`${cardClass} p-8 text-center text-mute`}>
          Nothing yet. It shows up here when someone sends feedback from the demo.
        </div>
      ) : (
        <ul className="space-y-3">
          {data.data.map((f) => (
            <li key={f.id} className={`${cardClass} p-5`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9375rem]">
                <span className={`font-semibold ${MOOD_CLASS[f.mood]}`}>
                  {MOODS.find((m) => m.mood === f.mood)?.label}
                </span>
                {!f.isRead && (
                  <span className="rounded-lg bg-raised px-2 py-0.5 text-sm text-accent">New</span>
                )}
                <span className="text-mute">
                  {f.page === "/" ? "Home" : f.page[1].toUpperCase() + f.page.slice(2)}, on a{" "}
                  {f.isPhone ? "phone" : "computer"}, {formatRelativeTime(f.createdAt)}
                </span>
                <button
                  onClick={() => {
                    if (window.confirm("Delete this feedback for good?")) change.mutate(f.id);
                  }}
                  disabled={change.isPending}
                  className={`${quietButton} ml-auto`}
                >
                  Delete
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{f.message}</p>
            </li>
          ))}
        </ul>
      )}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-[0.9375rem] text-mute">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className={secondaryButton}
          >
            Newer
          </button>
          Page {Math.min(page, data.pages)} of {data.pages}
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= data.pages}
            className={secondaryButton}
          >
            Older
          </button>
        </div>
      )}
    </div>
  );
}
