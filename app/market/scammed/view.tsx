"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, OutsideLink } from "@/components/MarketPage";
import { Select } from "@/components/PortfolioPicker";
import { cardClass, linkClass, Panel } from "@/components/ui";
import { SCAM_CHECK } from "@/lib/scam-signs";
import {
  ALWAYS,
  COUNTRIES,
  HAPPENED,
  REPORTS_CHECKED,
  SCAMMED,
  type WhatHappened,
} from "@/lib/scammed";
import { TRANSACTION } from "@/lib/transaction";

function Happened({
  item,
  isOpen,
  onTurn,
}: {
  item: WhatHappened;
  isOpen: boolean;
  onTurn: () => void;
}) {
  const tr = useTr();
  return (
    <li className="py-3">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={isOpen}
          onChange={onTurn}
          className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
        />
        <span className="font-medium">{tr(item.text)}</span>
      </label>
      {isOpen && (
        <div className="mt-3 space-y-3 border-l-2 border-accent pl-3 sm:ml-8">
          <NumberedSteps steps={item.steps} />
          {item.link && (
            <p>
              <Link href={item.link.href} className={linkClass}>
                {tr(item.link.label)}
              </Link>
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function WhereToReport() {
  const tr = useTr();
  const id = useId();
  const [country, setCountry] = useState("");
  const found = COUNTRIES.find((c) => c.id === country);
  const named = COUNTRIES.filter((c) => c.id !== "EU")
    .map((c) => ({ id: c.id, name: tr(c.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className={askLabel}>
          {tr("Country")}
        </label>
        <Select id={id} value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">{tr("Choose your country")}</option>
          {named.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="EU">{tr("Another country in the EU")}</option>
          <option value="other">{tr("Another country")}</option>
        </Select>
      </div>
      <div aria-live="polite" className="space-y-4">
        {found?.places.map(({ name, url, about, phone, email }) => (
          <div key={name}>
            <OutsideLink href={url}>{name}</OutsideLink>
            <p className="text-soft">{tr(about)}</p>
            {phone && (
              <p>
                {`${tr("Phone")}: `}
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                  {phone}
                </a>
              </p>
            )}
            {email && (
              <p className="break-words">
                {`${tr("Email")}: `}
                <a href={`mailto:${email}`} className={linkClass}>
                  {email}
                </a>
              </p>
            )}
          </div>
        ))}
        {country === "other" && (
          <p className="max-w-prose text-soft">
            {tr(
              "Go to your local police, and look for a page of your government about crimes on the internet. Make sure that the address is really theirs."
            )}
          </p>
        )}
      </div>
      <p className="text-sm text-mute">
        {tr("Checked on {0}. Things may have changed since.", tr.day(REPORTS_CHECKED))}
      </p>
    </div>
  );
}

/** What to do right after a scam. Nothing that is picked here leaves the browser. */
export function ScammedView() {
  const tr = useTr();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const turn = (id: string) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    setOpen(next);
  };
  return (
    <MarketPage
      path={SCAMMED}
      title={tr("I was scammed, what now?")}
      subtitle={tr("What to do in the first hour, and where to report it")}
      more={[
        { href: TRANSACTION, label: tr("What is this transaction?") },
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
      ]}
    >
      <section aria-labelledby="happened" className={`${cardClass} p-5 sm:p-6`}>
        <p className="max-w-prose text-lg text-soft">
          {tr("Take a deep breath. This happens to careful and clever people every day.")}
        </p>
        <h2 id="happened" className="mt-4 text-2xl font-semibold">
          {tr("First: tick what happened")}
        </h2>
        <p className="text-mute">
          {tr("The most urgent is at the top. What you tick stays on this device.")}
        </p>
        <ul className="mt-2 divide-y divide-line">
          {HAPPENED.map((item) => (
            <Happened
              key={item.id}
              item={item}
              isOpen={open.has(item.id)}
              onTurn={() => turn(item.id)}
            />
          ))}
        </ul>
      </section>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title={tr("Then, whatever happened")}>
          <NumberedSteps steps={ALWAYS} />
        </Panel>
        <Panel title={tr("Where to report it")}>
          <WhereToReport />
        </Panel>
      </div>
      <Panel title={tr("Will I get my money back?")}>
        <p className="max-w-prose text-soft">
          {tr(
            "Often not, and it is better to know that. The chances are best when you act within hours: with a bank or card payment, or when the coins are still at an exchange. Talk to someone you trust. You don't have to go through this alone."
          )}
        </p>
      </Panel>
    </MarketPage>
  );
}
