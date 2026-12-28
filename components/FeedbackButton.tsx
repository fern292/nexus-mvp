"use client";

import { useTr } from "@/components/Language";
import { useMutation } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/icons";
import { inputClass, Notice, primaryButton, secondaryButton, Spinner } from "@/components/ui";
import { api, errorMessage, type Mood } from "@/lib/client-api";

export const MOODS: Array<{ mood: Mood; label: string }> = [
  { mood: "GOOD", label: "Good" },
  { mood: "OKAY", label: "Okay" },
  { mood: "BAD", label: "Not good" },
];

// The same as MAX_FEEDBACK_LENGTH on the server.
const MAX_LENGTH = 1000;

function FeedbackForm({ close }: { close: () => void }) {
  const tr = useTr();
  const page = usePathname();
  const [mood, setMood] = useState<Mood | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const send = useMutation({
    mutationFn: () =>
      api("/api/feedback", "POST", {
        mood,
        message,
        page,
        website,
        isPhone: window.matchMedia("(max-width: 640px)").matches,
      }),
  });

  if (send.isSuccess) {
    return (
      <div role="status" className="space-y-5">
        <p className="text-soft">
          {tr("Thank you. It goes straight to the person who makes Folioheron.")}
        </p>
        <button onClick={close} className={primaryButton}>
          {tr("Back to the demo")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send.mutate();
      }}
      className="space-y-5"
    >
      <fieldset>
        <legend className="mb-2 text-[0.9375rem] text-soft">
          {tr("How is Folioheron so far?")}
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {MOODS.map(({ mood: value, label }) => (
            <label
              key={value}
              className="cursor-pointer rounded-xl border border-edge bg-ground px-2 py-2.5 text-center text-[0.9375rem] text-soft hover:bg-raised has-[:checked]:border-accent has-[:checked]:bg-raised has-[:checked]:font-semibold has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name="mood"
                required
                checked={mood === value}
                onChange={() => setMood(value)}
                className="sr-only"
              />
              {tr(label)}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block text-[0.9375rem] text-soft">
          {tr("What should be better, or stay?")}
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          maxLength={MAX_LENGTH}
          rows={4}
          className={`${inputClass} resize-y`}
        />
      </label>
      {/* People don't see this one. Programs that fill in every box give themselves away. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          {tr("Website")}
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
      {send.error && <Notice tone="error">{tr.any(errorMessage(send.error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={send.isPending} className={primaryButton}>
          {send.isPending && <Spinner />}
          {tr("Send feedback")}
        </button>
        <button type="button" onClick={close} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
      <p className="text-sm text-mute">
        {tr(
          "Sent without your name. We also note the page you're on, and whether you're on a phone. Please leave out anything private."
        )}
      </p>
    </form>
  );
}

export function FeedbackButton() {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-raised px-3.5 py-1.5 text-sm font-medium text-ink ring-1 ring-inset ring-edge/60 hover:ring-edge"
      >
        <Icon name="talk" className="h-4 w-4 text-accent" />
        {tr("Give feedback")}
      </button>
      {open && (
        <Dialog title={tr("Your feedback")} onClose={() => setOpen(false)}>
          <FeedbackForm close={() => setOpen(false)} />
        </Dialog>
      )}
    </>
  );
}
