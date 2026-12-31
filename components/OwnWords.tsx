"use client";

import Link from "next/link";
import { useTr } from "@/components/Language";
import { NoteText } from "@/components/CoinNote";
import { linkClass } from "@/components/ui";
import { useApi } from "@/lib/client-api";
import type { CoinNotes } from "@/lib/note-list";

/** What someone wrote about a coin when they were calm, for the moment they are about to sell it. */
export function OwnWords({ contract }: { contract: string }) {
  const tr = useTr();
  const { data } = useApi<{ data: CoinNotes[] }>("/api/notes");
  // Without an answer there is nothing to show, and selling doesn't wait for it.
  if (!data) return null;
  const note = data.data.find((n) => n.contract === contract);
  if (!note) {
    return (
      <p className="text-[0.9375rem] text-mute">
        {tr.rich(
          "Write down <0>why you bought it and what would make you sell</0>, and you see it here before you sell.",
          (s) => (
            <Link href={`/portfolio/${encodeURIComponent(contract)}`} className={linkClass}>
              {s}
            </Link>
          )
        )}
      </p>
    );
  }
  return (
    <section
      aria-label={tr("Before you sell")}
      className="max-w-prose space-y-3 rounded-2xl border-l-4 border-accent bg-raised p-4"
    >
      <h3 className="font-medium">{tr("Before you sell, this is what you wrote")}</h3>
      <NoteText text={note.text} sellWhen={note.sellWhen} />
    </section>
  );
}
