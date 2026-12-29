"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import Link from "next/link";
import { useTr } from "@/components/Language";
import {
  inputClass,
  linkClass,
  Notice,
  Panel,
  primaryButton,
  quietButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type MarketCoin } from "@/lib/client-api";
import { localDay, tomorrow } from "@/lib/format";
import { coverAmounts } from "@/lib/hidden";

// The same as MAX_NOTE_LENGTH on the server.
const MAX_LENGTH = 1000;

interface NoteProps {
  coin: Pick<MarketCoin, "contract" | "name">;
  note: string | null;
  remindAt: string | null;
}

export function NoteForm({ coin, note, remindAt, onClose }: NoteProps & { onClose: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const id = useId();
  const [text, setText] = useState(note ?? "");
  const oldDay = remindAt ? localDay(new Date(remindAt)) : "";
  const [day, setDay] = useState(oldDay);
  const save = useMutation({
    mutationFn: async (value: string) => {
      // A secret mustn't even be sent.
      const { noteProblem } = await import("@/lib/note-text");
      const problem = noteProblem(value);
      if (problem) throw new Error(problem);
      return api("/api/notes", "PUT", {
        contract: coin.contract,
        text: value,
        // Left out when it stays as it was.
        ...(day !== oldDay && {
          remindAt: day ? new Date(`${day}T09:00:00`).toISOString() : null,
        }),
      });
    },
    onSuccess: async () => {
      await Promise.all(
        ["/api/market/coins", "/api/notes"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] })
        )
      );
      onClose();
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(text);
      }}
      className="space-y-4"
    >
      <div>
        <textarea
          autoFocus
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LENGTH}
          aria-label={tr("Your note about {0}", coin.name)}
          aria-describedby={`${id}-hint`}
          placeholder={tr("Why you bought it, or when you plan to sell")}
          className={`${inputClass} h-auto resize-y py-3`}
        />
        <p id={`${id}-hint`} className="mt-2 text-sm text-mute">
          {tr(
            "It's saved in your Folioheron account. Leave out names, and never write down a password or recovery phrase."
          )}
        </p>
      </div>
      <div>
        <label htmlFor={`${id}-day`} className="mb-2 block text-[0.9375rem] font-medium text-soft">
          {tr("Remind me on")}
          <span className="font-normal text-mute"> {tr("(optional)")}</span>
        </label>
        <input
          id={`${id}-day`}
          type="date"
          min={tomorrow()}
          value={day}
          onChange={(e) => setDay(e.target.value)}
          aria-describedby={`${id}-day-hint`}
          className={`${inputClass} sm:max-w-xs`}
        />
        <p id={`${id}-day-hint`} className="mt-2 text-sm text-mute">
          {tr(
            "At 9 in the morning, under Alerts and on devices with alerts on. The reminder doesn't show what you wrote."
          )}
        </p>
      </div>
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={save.isPending || (!note && !text.trim())}
          className={primaryButton}
        >
          {save.isPending ? tr("Saving...") : tr("Save note")}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
        </button>
        {note && (
          <button
            type="button"
            onClick={() => save.mutate("")}
            disabled={save.isPending}
            className={quietButton}
          >
            {tr("Delete note")}
          </button>
        )}
      </div>
    </form>
  );
}

/** What someone wrote down about a coin, or a way to. */
export function CoinNote({ coin, note, remindAt }: NoteProps) {
  const tr = useTr();
  const [isOpen, setIsOpen] = useState(false);
  if (!note && !isOpen) {
    return (
      <p className="text-[0.9375rem]">
        <button onClick={() => setIsOpen(true)} className={linkClass}>
          {tr("Write a note about {0}", coin.name)}
        </button>
      </p>
    );
  }
  return (
    <Panel
      title={tr("Your note")}
      aside={
        !isOpen && (
          <button onClick={() => setIsOpen(true)} className={linkClass}>
            {tr("Change note")}
          </button>
        )
      }
    >
      {isOpen ? (
        <NoteForm coin={coin} note={note} remindAt={remindAt} onClose={() => setIsOpen(false)} />
      ) : (
        <>
          <p className="max-w-prose whitespace-pre-wrap break-words text-[0.9375rem] leading-relaxed text-soft">
            {tr.isHidden ? coverAmounts(note!) : note}
          </p>
          <p className="mt-3 text-sm text-mute">
            {remindAt && <>{tr("Reminder on {0}", tr.day(localDay(new Date(remindAt))))} · </>}
            <Link href="/portfolio/notes" className={linkClass}>
              {tr("All your notes")}
            </Link>
          </p>
        </>
      )}
    </Panel>
  );
}
