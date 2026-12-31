"use client";

import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, OutsideLink, PickOne } from "@/components/MarketPage";
import { cardClass, Notice, Panel } from "@/components/ui";
import { BACKUP_RULES, BACKUP_TEST, BACKUPS_CHECKED, WAYS } from "@/lib/backup-test";
import { SAFETY } from "@/lib/safety-steps";

/** How to try out a backup before it is needed. Nothing is asked for, so nothing can be typed in. */
export function BackupTestView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const way = WAYS.find((w) => w.id === picked);
  return (
    <MarketPage
      path={BACKUP_TEST}
      title={tr("Would my backup work?")}
      subtitle={tr("Test your recovery phrase before you need it")}
      more={[
        { href: SAFETY, label: tr("Crypto safety checklist") },
        {
          href: "/guides/what-happens-to-my-coins-if-i-die",
          label: tr("What happens to my coins if I die?"),
        },
      ]}
    >
      <Notice tone="warning">
        {tr(
          "Never type your recovery phrase into a website, also not into this one. Folioheron never asks for it."
        )}
      </Notice>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne
          question="Where are your coins?"
          options={WAYS}
          picked={picked}
          onPick={setPicked}
        />
        <section
          aria-label={tr("The answer")}
          aria-live="polite"
          className={`${cardClass} space-y-4 p-5 sm:p-6 lg:sticky lg:top-6`}
        >
          {way ? (
            <>
              <h2 className="text-lg font-medium">{tr("How to test it")}</h2>
              <NumberedSteps steps={way.steps} />
              {way.page && (
                <div>
                  <OutsideLink href={way.page.url}>
                    {tr("How {0} explains it", way.page.name)}
                  </OutsideLink>
                  <p className="text-sm text-mute">
                    {tr("Checked on {0}. Things may have changed since.", tr.day(BACKUPS_CHECKED))}
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
          )}
        </section>
      </div>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {BACKUP_RULES.map((rule) => (
            <li key={rule}>{tr(rule)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
