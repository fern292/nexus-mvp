"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, inputClass, linkClass, PageHeader, Panel } from "@/components/ui";
import { findNames, NAMES_CHECKED, NEW_NAMES, type NewName, type SwapState } from "@/lib/new-names";
import { SCAM_CHECK } from "@/lib/scam-signs";

const STATES: Record<SwapState, { text: string; ink: string }> = {
  none: { text: "Nothing to do", ink: "text-gain" },
  open: { text: "Can still be swapped", ink: "text-accent" },
  ask: { text: "Not every way works any more", ink: "text-warn" },
  closed: { text: "Swapping has ended", ink: "text-loss" },
};

function Change({ change }: { change: NewName }) {
  const tr = useTr();
  const { before, after, rate, year, state, text, source } = change;
  const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 6 });
  return (
    <li className={`${cardClass} space-y-2 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-xl font-medium">
          {before[0] === after[0]
            ? tr("{0} moved", before[0])
            : tr("{0} is now {1}", before[0], after[0])}
        </h2>
        <p className={`font-medium ${STATES[state].ink}`}>{tr(STATES[state].text)}</p>
      </div>
      <p className="text-[0.9375rem] text-mute">
        {before[1] === after[1] ? after[1] : tr("{0} became {1}", before[1], after[1])}
        {" · "}
        {tr("since {0}", year)}
        {" · "}
        {tr("{0} old for {1} new", number(rate[0]), number(rate[1]))}
      </p>
      <p className="max-w-prose">{tr(text)}</p>
      <p className="text-[0.9375rem]">
        <a
          href={source}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={tr("Read more about {0} at {1}", before[0], new URL(source).hostname)}
          className={linkClass}
        >
          {tr("Read more at {0}", new URL(source).hostname)}
        </a>
      </p>
    </li>
  );
}

/** Coins that were renamed or swapped for new ones, and what is left to do. */
export function NewNamesView() {
  const tr = useTr();
  const [query, setQuery] = useState("");
  const found = findNames(query);
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Has my coin changed its name?")}
        subtitle={tr("Coins that were renamed or swapped for a new one, and what you have to do")}
      >
        <ShareLink path={NEW_NAMES} title={tr("Has my coin changed its name?")} />
      </PageHeader>
      <input
        type="search"
        aria-label={tr("Search by the old or the new name")}
        placeholder={tr("Search by the old or the new name")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={inputClass}
      />
      <p aria-live="polite" className="sr-only">
        {tr("{0} found", found.length)}
      </p>
      {found.length > 0 ? (
        <ul className="space-y-4">
          {found.map((change) => (
            <Change key={change.id} change={change} />
          ))}
        </ul>
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "Not on this list. It only has well-known coins, so look on the website of the coin too."
          )}
        </p>
      )}
      <Panel title={tr("Stay safe when you swap")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "Scammers love these changes. Never follow a link from a message, an ad or a coin that showed up in your wallet. Go to the website of the project yourself."
            )}
          </li>
          <li>
            {tr(
              "Nobody needs your recovery phrase for a swap. If someone says it has to happen today, take your time."
            )}{" "}
            <Link href={SCAM_CHECK} className={linkClass}>
              {tr("Is this a crypto scam?")}
            </Link>
          </li>
          <li>
            {tr(
              "A swap can count as a sale for your taxes in some countries. Write down the day and how many coins you got."
            )}
          </li>
        </ul>
      </Panel>
      <p className="text-sm text-mute">
        {tr("Checked on {0}. Things may have changed since.", tr.day(NAMES_CHECKED))}
      </p>
    </div>
  );
}
