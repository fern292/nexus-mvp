"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { ACCOUNTANT } from "@/lib/accountant-page";
import { DIVORCE, DIVORCE_CASES, DIVORCE_CHECKED, DIVORCE_LIST } from "@/lib/divorce";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";

export function DivorceView() {
  const tr = useTr();
  return (
    <MarketPage
      path={DIVORCE}
      title={tr("Crypto in a divorce")}
      subtitle={tr("How coins are found, valued and split, and what to write down")}
      more={[
        { href: ACCOUNTANT, label: tr("A folder for your accountant") },
        { href: SECURE_ACCOUNTS, label: tr("Secure my accounts") },
      ]}
    >
      <CasePicker question="Where are you now?" cases={DIVORCE_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(DIVORCE_CHECKED))}{" "}
          {tr("This is no legal advice. The rules differ from place to place, so ask a lawyer.")}
        </p>
      </CasePicker>
      <Panel title={tr("What belongs on the list")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {DIVORCE_LIST.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
