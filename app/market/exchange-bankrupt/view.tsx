"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import {
  BANKRUPT,
  BANKRUPT_CASES,
  BANKRUPT_CHECKED,
  BANKRUPT_SHARE,
  CAME_BACK,
} from "@/lib/exchange-bankrupt";
import { INSURED } from "@/lib/insured";
import { WHERE_KEPT } from "@/lib/where-kept";

export function BankruptView() {
  const tr = useTr();
  return (
    <MarketPage
      path={BANKRUPT}
      title={tr("My exchange went bankrupt")}
      subtitle={tr("How to claim your money, and what usually comes back")}
      more={[
        { href: INSURED, label: tr("Is my crypto insured?") },
        { href: WHERE_KEPT, label: tr("Where are my coins kept?") },
      ]}
    >
      <CasePicker question="Where do you stand?" cases={BANKRUPT_CASES} />
      <Panel title={tr("What came back in other cases")}>
        <p className="max-w-prose text-[0.9375rem] text-soft">
          {tr("Measured by what the coins were worth on the day it failed")}
        </p>
        <dl className="mt-3 divide-y divide-line">
          {CAME_BACK.map(({ name, failed, text }) => (
            <div key={name} className="py-3">
              <dt className="font-medium">
                {name} <span className="font-normal text-mute">({tr.day(failed)})</span>
              </dt>
              <dd className="text-soft">{tr(text)}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(BANKRUPT_CHECKED))}
        </p>
      </Panel>
      <Panel title={tr("Why a high percentage can still be little")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {BANKRUPT_SHARE.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
