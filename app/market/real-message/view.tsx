"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import {
  MESSAGE_CASES,
  MESSAGE_CHECKED,
  MESSAGE_HABITS,
  NEVER_ASKED,
  REAL_MESSAGE,
} from "@/lib/real-message";
import { SCAM_CHECK } from "@/lib/scam-signs";

export function RealMessageView() {
  const tr = useTr();
  return (
    <MarketPage
      path={REAL_MESSAGE}
      title={tr("Is this message really from my exchange?")}
      subtitle={tr("Real or fake, and what to do if you already clicked")}
      more={[
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
        { href: ACCOUNT_LOCKED, label: tr("My exchange locked my account") },
      ]}
    >
      <CasePicker question="What did you get?" cases={MESSAGE_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(MESSAGE_CHECKED))}
        </p>
      </CasePicker>
      <Panel title={tr("What a real exchange never asks for")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {NEVER_ASKED.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
      <Panel title={tr("So that fake messages can't hurt you")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {MESSAGE_HABITS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
