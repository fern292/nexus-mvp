"use client";

import Link from "next/link";
import { useState } from "react";
import { NoteForm } from "@/components/CoinNote";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  Skeleton,
} from "@/components/ui";
import { EVERY, type Every } from "@/lib/buying-plan";
import { useApi } from "@/lib/client-api";
import { localDay } from "@/lib/format";
import { coverAmounts } from "@/lib/hidden";

interface Note {
  contract: string;
  name: string;
  text: string;
  remindAt: string | null;
}
interface Plan {
  id: string;
  contract: string;
  name: string;
  usd: number;
  every: Every;
  nextAt: string;
}

const coinPage = (contract: string) => `/portfolio/${encodeURIComponent(contract)}`;

/** What someone will be reminded of, the next one first. */
function Reminders({ notes, plans }: { notes: Note[]; plans: Plan[] }) {
  const tr = useTr();
  const all = [
    ...notes.flatMap(({ contract, name, remindAt }) =>
      remindAt
        ? [
            {
              key: contract,
              contract,
              at: remindAt,
              title: tr("Your note about {0}", name),
              href: coinPage(contract),
            },
          ]
        : []
    ),
    ...plans.map(({ id, contract, name, usd, every, nextAt }) => ({
      key: id,
      contract,
      at: nextAt,
      title: tr("Buy {0} of {1}, {2}", tr.usd(usd), name, tr(EVERY[every])),
      href: "/portfolio/plan",
    })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  if (all.length === 0) return null;
  return (
    <Panel title={tr("Coming up")}>
      <ul>
        {all.map(({ key, contract, at, title, href }) => (
          <li
            key={key}
            className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
          >
            <TokenMark contract={contract} />
            <div className="min-w-0 flex-1">
              <Link href={href} className="block break-words rounded font-semibold hover:underline">
                {title}
              </Link>
              <p className="text-sm text-mute">{tr.day(localDay(new Date(at)))}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function NoteRow({ note }: { note: Note }) {
  const tr = useTr();
  const [isOpen, setIsOpen] = useState(false);
  const { contract, name, text, remindAt } = note;
  return (
    <li className="border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="mb-2 flex items-center gap-3">
        <TokenMark contract={contract} />
        <Link
          href={coinPage(contract)}
          className="min-w-0 flex-1 truncate rounded font-semibold hover:underline"
        >
          {name}
        </Link>
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label={tr("Change the note about {0}", name)}
            className={`${linkClass} -my-2 shrink-0 py-2`}
          >
            {tr("Change")}
          </button>
        )}
      </div>
      {isOpen ? (
        <NoteForm
          coin={{ contract, name }}
          note={text}
          remindAt={remindAt}
          onClose={() => setIsOpen(false)}
        />
      ) : (
        <p className="max-w-prose whitespace-pre-wrap break-words text-[0.9375rem] leading-relaxed text-soft">
          {tr.isHidden ? coverAmounts(text) : text}
        </p>
      )}
    </li>
  );
}

/** Every note someone wrote about a coin, and every reminder that is still to come. */
export function NotesView() {
  const tr = useTr();
  const notes = useApi<{ data: Note[] }>("/api/notes");
  const plans = useApi<{ data: Plan[] }>("/api/plans");
  const [search, setSearch] = useState("");
  const error = (!notes.data && notes.error) || (!plans.data && plans.error);
  const all = notes.data?.data ?? [];
  const wanted = search.trim().toLowerCase();
  const matching = all.filter(({ name, text }) =>
    `${name}\n${text}`.toLowerCase().includes(wanted)
  );
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Notes and reminders")}
        subtitle={tr(
          "Everything you wrote about your coins, and what Folioheron will remind you of."
        )}
      />
      {error ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !notes.data || !plans.data ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <Reminders notes={all} plans={plans.data.data} />
          {all.length === 0 ? (
            <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
              {tr(
                "You have no notes yet. Open a coin and choose “Write a note”, for example about why you bought it."
              )}
            </p>
          ) : (
            <Panel title={tr("Your notes")}>
              {all.length > 5 && (
                <input
                  type="search"
                  aria-label={tr("Search your notes")}
                  placeholder={tr("Search your notes")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`${inputClass} mb-4`}
                />
              )}
              {matching.length === 0 && (
                <p className="py-6 text-center text-[0.9375rem] text-mute">
                  {tr("No note matches that.")}
                </p>
              )}
              <ul>
                {matching.map((note) => (
                  <NoteRow key={note.contract} note={note} />
                ))}
              </ul>
            </Panel>
          )}
          <p className="text-[0.9375rem] text-mute">
            {tr.rich(
              "To be reminded to buy a coin again and again, go to <0>Buying regularly</0>.",
              (s) => (
                <Link href="/portfolio/plan" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </>
      )}
    </div>
  );
}
