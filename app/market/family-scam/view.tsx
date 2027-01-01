"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { FAMILY_CASES, FAMILY_CHECKED, FAMILY_SCAM, SAY_IT } from "@/lib/family-scam";
import { REAL_MESSAGE } from "@/lib/real-message";
import { SAFETY } from "@/lib/safety-steps";

export function FamilyScamView() {
  const tr = useTr();
  return (
    <MarketPage
      path={FAMILY_SCAM}
      title={tr("Someone in my family is being scammed")}
      subtitle={tr("How to talk to them, and how to stop the next payment")}
      more={[
        { href: REAL_MESSAGE, label: tr("Is this message really from my exchange?") },
        { href: SAFETY, label: tr("Crypto safety checklist") },
      ]}
    >
      <CasePicker question="What is going on?" cases={FAMILY_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(FAMILY_CHECKED))}
        </p>
      </CasePicker>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {[
          { title: tr("What helps"), texts: SAY_IT.better },
          { title: tr("What makes them shut down"), texts: SAY_IT.worse },
        ].map(({ title, texts }) => (
          <Panel key={title} title={title}>
            <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
              {texts.map((text) => (
                <li key={text}>{tr(text)}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </MarketPage>
  );
}
