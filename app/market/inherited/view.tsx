"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { Notice, Panel } from "@/components/ui";
import { CONVERTER } from "@/lib/convert";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import {
  INHERITED,
  INHERITED_CASES,
  INHERITED_CHECKED,
  INHERITED_TAXES,
  INHERITED_WARNING,
  IRS_INHERITED,
} from "@/lib/inherited";

export function InheritedView() {
  const tr = useTr();
  return (
    <MarketPage
      path={INHERITED}
      title={tr("I inherited crypto")}
      subtitle={tr("How to find it, move it safely, and what to ask a tax adviser")}
      more={[
        { href: CONVERTER, label: tr("Crypto converter") },
        { href: FAMILY_SHEET, label: tr("A sheet for your family") },
      ]}
    >
      <CasePicker question="What do you know so far?" cases={INHERITED_CASES}>
        <Notice tone="warning">{tr(INHERITED_WARNING)}</Notice>
        <Panel title={tr("For the tax adviser")}>
          <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
            {INHERITED_TAXES.map((text) => (
              <li key={text}>{tr(text)}</li>
            ))}
          </ul>
          <p className="mt-2">
            <OutsideLink href={IRS_INHERITED}>
              {tr("What the US tax office says about inherited things")}
            </OutsideLink>
          </p>
          <p className="text-sm text-mute">
            {tr("Checked on {0}. Things may have changed since.", tr.day(INHERITED_CHECKED))}
          </p>
        </Panel>
      </CasePicker>
    </MarketPage>
  );
}
