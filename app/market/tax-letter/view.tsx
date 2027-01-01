"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { SET_ASIDE } from "@/lib/set-aside";
import {
  LETTER_CASES,
  LETTER_CHECKED,
  LETTER_HELP,
  LETTER_PAPERS,
  TAX_LETTER,
} from "@/lib/tax-letter";

export function TaxLetterView() {
  const tr = useTr();
  return (
    <MarketPage
      path={TAX_LETTER}
      title={tr("I got a letter from the tax office about crypto")}
      subtitle={tr("What it means, what to gather, and when to get help")}
      more={[
        { href: SET_ASIDE, label: tr("Money to set aside for taxes") },
        { href: "/portfolio/taxes", label: tr("Tax report") },
      ]}
    >
      <CasePicker question="Which letter is it?" cases={LETTER_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(LETTER_CHECKED))}
        </p>
      </CasePicker>
      <Panel title={tr("What to gather")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {LETTER_PAPERS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
      <Panel title={tr("When to get help")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {LETTER_HELP.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
