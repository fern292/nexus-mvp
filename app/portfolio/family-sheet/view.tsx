"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  primaryButton,
  Skeleton,
  Switch,
} from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import type { SheetPlace } from "@/lib/family-sheet";
import type { Tr } from "@/lib/language";
import { looks, variablesOf } from "@/lib/theme";

type HasSecret = (text: string) => boolean;

const MAX_NOTE = 300;
const HELPER = "helper";
const OTHER = "other";
/** Paper is white, whatever someone's screen looks like. */
const PAPER = variablesOf(looks.light);

const nameOf = (place: SheetPlace, tr: Tr) =>
  place.name ?? (place.network ? tr("Wallet on {0}", place.network) : tr("Wallet"));

function NoteField({
  label,
  placeholder,
  hasSecret,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  /** Null while it loads. Nothing can be typed before it is there. */
  hasSecret: HasSecret | null;
  value: string;
  onChange: (text: string) => void;
}) {
  const tr = useTr();
  const id = useId();
  const [isRefused, setRefused] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-soft">
        {label}
        <span className="font-normal text-mute"> {tr("(optional)")}</span>
      </label>
      <textarea
        id={id}
        rows={2}
        maxLength={MAX_NOTE}
        autoComplete="off"
        spellCheck={false}
        disabled={hasSecret === null}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          const isSecret = hasSecret!(e.target.value);
          setRefused(isSecret);
          onChange(isSecret ? "" : e.target.value);
        }}
        className={inputClass}
      />
      {isRefused && (
        <div className="mt-2">
          <Notice tone="error">
            {tr(
              "That looks like a private key or a recovery phrase, so it was removed. Only write where it is kept."
            )}
          </Notice>
        </div>
      )}
    </div>
  );
}

/** What was typed, or lines to write on by hand. */
function Written({ title, text }: { title: string; text: string | undefined }) {
  return (
    <div className="mt-3 break-before-avoid break-inside-avoid">
      <p className="text-sm font-medium text-mute">{title}</p>
      {text?.trim() ? (
        <p className="whitespace-pre-wrap break-words">{text.trim()}</p>
      ) : (
        <div aria-hidden>
          <div className="h-7 border-b border-edge" />
          <div className="h-7 border-b border-edge" />
        </div>
      )}
    </div>
  );
}

function Place({
  place,
  note,
  withAmounts,
}: {
  place: SheetPlace;
  note: string | undefined;
  withAmounts: boolean;
}) {
  const tr = useTr();
  return (
    <section className="border-t border-line pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 break-after-avoid">
        <h3 className="text-lg font-semibold">{nameOf(place, tr)}</h3>
        {withAmounts && <p className="font-medium tabular-nums">{tr.usd(place.totalUsd)}</p>}
      </div>
      {place.address ? (
        <>
          <p className="text-sm text-mute">
            {tr("Public address on {0}", place.network ?? tr("Ethereum and networks like it"))}
          </p>
          <p className="break-all font-mono text-sm">{place.address}</p>
        </>
      ) : (
        <p className="text-sm text-mute">{tr("Written down by hand, for example an exchange")}</p>
      )}
      <ul className="mt-2">
        {place.coins.map(({ coin, amount, valueUsd }) => (
          <li
            key={coin.contract}
            className="flex break-inside-avoid justify-between gap-4 border-b border-line py-1.5"
          >
            <span className="min-w-0 break-words">
              {coin.name} <span className="text-mute">{coin.symbol}</span>
            </span>
            {withAmounts && (
              <span className="shrink-0 text-right tabular-nums">
                {tr.amount(amount)}
                <span className="block text-sm text-mute">{tr.usd(valueUsd)}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      {place.smaller > 0 && (
        <p className="mt-1.5 text-sm text-mute">
          {place.smaller === 1
            ? tr("And 1 more worth next to nothing")
            : tr("And {0} more worth next to nothing", place.smaller)}
        </p>
      )}
      <Written title={tr("How to get to it")} text={note} />
    </section>
  );
}

/** What someone needs to know who never had a coin, on the sheet itself. */
const ADVICE = [
  "There is no hurry. The coins stay where they are, though their value goes up and down.",
  "Whoever has a wallet's recovery phrase can take everything in it. Never type it on a website, photograph it or tell it to anyone who calls or writes, whoever they say they are.",
  "This sheet can't move any coins. For a wallet you need its device, or its recovery phrase. For an exchange, write to it through its own website. Most have a way for families.",
  "Before you sell, ask someone you trust and know in person, and find out about taxes.",
];

export function FamilySheetView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: SheetPlace[] }>("/api/family-sheet");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [withAmounts, setWithAmounts] = useState(true);
  const [today] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [hasSecret, setHasSecret] = useState<HasSecret | null>(null);
  // It brings a list of two thousand words along.
  useEffect(() => {
    void import("@/lib/note-text").then((text) => setHasSecret(() => text.hasSecret));
  }, []);
  const places = data?.data;
  const write = (id: string) => (text: string) => setNotes((n) => ({ ...n, [id]: text }));
  return (
    <div className="space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("A sheet for your family")}
        subtitle={tr("What you have and where, on paper, for whoever may need it one day")}
      >
        <Link href="/guides/what-happens-to-my-coins-if-i-die" className={linkClass}>
          {tr("What happens to my coins if I die?")}
        </Link>
      </PageHeader>
      {error && !places && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!places && !error && <Skeleton className="h-[36rem]" />}
      {places?.length === 0 && (
        <p className={`${cardClass} p-6 text-mute`}>
          {tr("There is nothing to write down yet. Add a wallet or a coin first.")}
        </p>
      )}
      {places && places.length > 0 && (
        <>
          <section className={`${cardClass} space-y-5 p-5 sm:p-6`}>
            <h2 className="text-lg font-medium">{tr("What only you know")}</h2>
            <Notice tone="warning">
              {tr(
                "Write where things are kept, never the recovery phrase, a private key or a password. What you type stays on this page: it isn't saved or sent, and is gone when you leave."
              )}
            </Notice>
            {places.map((place) => (
              <NoteField
                hasSecret={hasSecret}
                key={place.id}
                label={tr("How to get to {0}", nameOf(place, tr))}
                placeholder={
                  place.address
                    ? tr("The device is in the desk, and the envelope with the phrase in the safe")
                    : tr("The account is on Coinbase, under my usual email")
                }
                value={notes[place.id] ?? ""}
                onChange={write(place.id)}
              />
            ))}
            <NoteField
              hasSecret={hasSecret}
              label={tr("Who can help")}
              placeholder={tr("Someone you trust who knows about this, and how to reach them")}
              value={notes[HELPER] ?? ""}
              onChange={write(HELPER)}
            />
            <NoteField
              hasSecret={hasSecret}
              label={tr("Anything else")}
              placeholder={tr("What you would like to happen with it")}
              value={notes[OTHER] ?? ""}
              onChange={write(OTHER)}
            />
            <div className="flex items-center justify-between gap-4">
              <span aria-hidden className="text-[0.9375rem] text-soft">
                {tr("Show how much there is")}
              </span>
              <Switch
                checked={withAmounts}
                label={tr("Show how much there is")}
                onChange={() => setWithAmounts(!withAmounts)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button onClick={() => window.print()} className={primaryButton}>
                {tr("Print")}
              </button>
              <p className="text-sm text-mute">
                {tr(
                  "Keep it like a will. It shows what you have. Leave a field empty for lines to write on by hand."
                )}
              </p>
            </div>
          </section>
          <article
            data-sheet
            aria-label={tr("The sheet")}
            style={PAPER}
            className="space-y-5 rounded-2xl bg-panel p-5 text-ink sm:p-8"
          >
            <header>
              <h2 className="text-2xl font-semibold">{tr("My crypto, and where it is")}</h2>
              <p className="text-mute">
                {tr("As of {0}", tr.day(today))}
                {withAmounts &&
                  ` · ${tr("Together {0}", tr.usd(places.reduce((sum, p) => sum + p.totalUsd, 0)))}`}
              </p>
            </header>
            <section className="break-inside-avoid">
              <h3 className="text-lg font-semibold">{tr("Read this first")}</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                {ADVICE.map((text) => (
                  <li key={text}>{tr(text)}</li>
                ))}
              </ul>
            </section>
            {places.map((place) => (
              <Place
                key={place.id}
                place={place}
                note={notes[place.id]}
                withAmounts={withAmounts}
              />
            ))}
            <section className="break-inside-avoid border-t border-line pt-1">
              <Written title={tr("Who can help")} text={notes[HELPER]} />
              <Written title={tr("Anything else")} text={notes[OTHER]} />
            </section>
          </article>
        </>
      )}
    </div>
  );
}
