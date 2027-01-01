"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { CHARITY } from "@/lib/charity";
import { CHILDREN } from "@/lib/children";
import {
  GIVE_CHECKED,
  GIVE_COUNTRIES,
  GIVE_FAMILY,
  GIVE_NOTES,
  WAYS_TO_GIVE,
} from "@/lib/give-family";

export function GiveFamilyView() {
  const tr = useTr();
  return (
    <MarketPage
      path={GIVE_FAMILY}
      title={tr("Give crypto to a friend or family member")}
      subtitle={tr("The easiest way, and when it matters for taxes")}
      more={[
        { href: CHILDREN, label: tr("Crypto for your children") },
        { href: CHARITY, label: tr("Give crypto to charity") },
      ]}
    >
      <CasePicker question="Who is it for?" cases={WAYS_TO_GIVE} />
      <CasePicker
        question="Where do you pay taxes?"
        cases={GIVE_COUNTRIES}
        label="What it means for taxes"
      >
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(GIVE_CHECKED))}
        </p>
      </CasePicker>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {GIVE_NOTES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
