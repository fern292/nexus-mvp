"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  cardClass,
  inputClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatRelativeTime } from "@/lib/format";

interface Overview {
  joined: number;
  perDay: number;
  missing: string[];
  letters: {
    id: string;
    subject: string;
    body: string;
    createdAt: string;
    finishedAt: string | null;
    sent: number;
  }[];
}

const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** Write to everyone who asked for news. The server only answers the owner. */
export function NewsletterView() {
  const queryClient = useQueryClient();
  const { data, error } = useApi<Overview>("/api/newsletter");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const send = useMutation({
    mutationFn: async (toAll: boolean) => {
      await api("/api/newsletter", "POST", { subject, body, toAll });
      return toAll;
    },
    onSuccess: (toAll) => {
      if (toAll) {
        setSubject("");
        setBody("");
      }
      return queryClient.invalidateQueries({ queryKey: ["/api/newsletter"] });
    },
  });
  const header = <PageHeader title="Newsletter" subtitle="Only you can see this page." />;

  if (error && !data) {
    const message = errorMessage(error);
    return (
      <div className="space-y-5">
        {header}
        <Notice tone="info">
          {message === "Not found"
            ? "Only the owner of this Folioheron can write a newsletter."
            : message}
        </Notice>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="space-y-5">
        {header}
        <Skeleton className="h-60" />
      </div>
    );
  }
  const isReady = data.missing.length === 0;
  const isEmpty = !subject.trim() || !body.trim();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {header}
      <section className={`${cardClass} p-5`}>
        <p className="text-3xl font-semibold">{people(data.joined)}</p>
        <p className="text-soft">
          asked for news. Their addresses are locked, and nobody can read them here.
        </p>
      </section>
      {!isReady && (
        <Notice tone="info">
          Before you can send anything, add this in Vercel: {data.missing.join(", ")}.
        </Notice>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send.mutate(false);
        }}
        className={`${cardClass} space-y-4 p-5`}
      >
        <label className="block space-y-2">
          <span className="font-medium">Subject</span>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={150}
            className={inputClass}
          />
        </label>
        <label className="block space-y-2">
          <span className="font-medium">What you want to say</span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={20_000}
            rows={12}
            className={`${inputClass} h-auto py-3 leading-relaxed`}
          />
        </label>
        <p className="text-[0.9375rem] text-mute">
          Leave an empty line between paragraphs. Web addresses become links. The link to stop the
          emails and your postal address are added below it.
        </p>
        <div className="flex flex-wrap gap-3">
          <button disabled={!isReady || isEmpty || send.isPending} className={secondaryButton}>
            Send a test to me
          </button>
          <button
            type="button"
            disabled={!isReady || isEmpty || data.joined === 0 || send.isPending}
            onClick={() => {
              if (window.confirm(`Send this to ${people(data.joined)}? It can't be called back.`)) {
                send.mutate(true);
              }
            }}
            className={primaryButton}
          >
            Send to {people(data.joined)}
          </button>
        </div>
        {send.error && <Notice tone="error">{errorMessage(send.error)}</Notice>}
        {send.isSuccess && (
          <Notice tone="info">
            {send.data
              ? `It's on its way. At most ${data.perDay} go out in a day, and the rest follow by themselves.`
              : "Sent to your own email address."}
          </Notice>
        )}
      </form>
      {data.letters.length > 0 && (
        <section className={`${cardClass} p-5`}>
          <h2 className="mb-3 text-lg font-semibold">Sent</h2>
          <ul className="divide-y divide-line">
            {data.letters.map((letter) => (
              <li key={letter.id} className="py-3">
                <details>
                  <summary className="cursor-pointer">
                    <span className="font-medium">{letter.subject}</span>
                    <span className="block text-[0.9375rem] text-mute">
                      {formatRelativeTime(letter.createdAt)}, to {people(letter.sent)}
                      {letter.finishedAt ? "" : " so far"}
                    </span>
                  </summary>
                  <p className="mt-3 whitespace-pre-wrap text-soft [overflow-wrap:anywhere]">
                    {letter.body}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
