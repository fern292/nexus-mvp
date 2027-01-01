"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { useTr } from "@/components/Language";
import { NumberedSteps, OutsideLink, PickOne } from "@/components/MarketPage";
import { Remarks } from "@/components/Remarks";
import { cardClass, linkClass } from "@/components/ui";
import type { Case } from "@/lib/cases";

/** A question about someone's situation, with what to do next to it. What they pick isn't sent. */
export function CasePicker({
  question,
  cases,
  label = "The answer",
  children,
}: {
  question: string;
  cases: Case[];
  /** What the answer is called, for a page with two such questions. */
  label?: string;
  /** What everyone should know, below the answer. */
  children?: ReactNode;
}) {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const found = cases.find((c) => c.id === picked);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <PickOne question={question} options={cases} picked={picked} onPick={setPicked} />
      <div className="space-y-5 lg:sticky lg:top-6">
        <section
          aria-label={tr(label)}
          aria-live="polite"
          className={`${cardClass} space-y-4 p-5 sm:p-6`}
        >
          {found ? (
            <>
              <Remarks
                remarks={[{ tone: found.tone, title: tr(found.title), text: tr(found.answer) }]}
              />
              <NumberedSteps steps={found.steps} />
              {found.link && (
                <p>
                  <Link href={found.link.href} className={linkClass}>
                    {tr(found.link.label)}
                  </Link>
                </p>
              )}
              {found.sources && (
                <ul className="flex flex-wrap gap-x-5">
                  {found.sources.map(({ name, url }) => (
                    <li key={url}>
                      <OutsideLink href={url}>{tr("How {0} explains it", name)}</OutsideLink>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
          )}
        </section>
        {children}
      </div>
    </div>
  );
}
