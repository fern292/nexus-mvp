"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { INSURED, INSURED_CASES, INSURED_CHECKED, INSURED_WORDS } from "@/lib/insured";
import { SCAMMED } from "@/lib/scammed";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";

export function InsuredView() {
  const tr = useTr();
  return (
    <MarketPage
      path={INSURED}
      title={tr("Is my crypto insured?")}
      subtitle={tr("What is and isn't covered, wherever your crypto is")}
      more={[
        { href: SECURE_ACCOUNTS, label: tr("Secure my accounts") },
        { href: SCAMMED, label: tr("I was scammed, what now?") },
      ]}
    >
      <CasePicker question="What do you want to know about?" cases={INSURED_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(INSURED_CHECKED))}
        </p>
      </CasePicker>
      <Panel title={tr("When someone says insured")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {INSURED_WORDS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
