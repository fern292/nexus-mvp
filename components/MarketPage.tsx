"use client";

import Link from "next/link";
import { type ReactNode, useId } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader } from "@/components/ui";

/** The frame of a page under Market Watch. The texts are already in the reader's language. */
export function MarketPage({
  path,
  title,
  subtitle,
  more,
  children,
}: {
  path: string;
  title: string;
  subtitle: string;
  /** Links to related pages, at the end. */
  more: Array<{ href: string; label: string }>;
  children: ReactNode;
}) {
  const tr = useTr();
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader title={title} subtitle={subtitle}>
        <ShareLink path={path} title={title} />
      </PageHeader>
      {children}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        {more.map(({ href, label }) => (
          <Link key={href} href={href} className={linkClass}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** One question with a few answers, of which one can be picked. */
export function PickOne({
  question,
  options,
  picked,
  onPick,
}: {
  question: string;
  options: Array<{ id: string; text: string }>;
  picked: string | undefined;
  onPick: (id: string) => void;
}) {
  const tr = useTr();
  const name = useId();
  return (
    <fieldset className={`${cardClass} min-w-0 p-5 sm:p-6`}>
      <legend className="float-left mb-2 text-lg font-medium">{tr(question)}</legend>
      <div className="clear-both divide-y divide-line">
        {options.map(({ id, text }) => (
          <label key={id} className="flex cursor-pointer items-start gap-3 py-3">
            <input
              type="radio"
              name={name}
              checked={picked === id}
              onChange={() => onPick(id)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
            />
            <span>{tr(text)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Things to do, one after the other. */
export function NumberedSteps({ steps }: { steps: string[] }) {
  const tr = useTr();
  return (
    <ol className="max-w-prose list-decimal space-y-2 pl-6 text-soft marker:font-medium marker:text-mute">
      {steps.map((step) => (
        <li key={step} className="pl-1">
          {tr(step)}
        </li>
      ))}
    </ol>
  );
}

/** A link to a page of someone else, which opens next to this one. */
export function OutsideLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${linkClass} inline-block py-1`}
    >
      {children}
    </a>
  );
}
