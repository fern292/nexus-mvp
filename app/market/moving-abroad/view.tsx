"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { CONVERTER } from "@/lib/convert";
import { BEFORE_MOVING, MOVING, MOVING_CASES, MOVING_CHECKED } from "@/lib/moving";

export function MovingAbroadView() {
  const tr = useTr();
  return (
    <MarketPage
      path={MOVING}
      title={tr("I'm moving to another country")}
      subtitle={tr("What to sort out for your coins, accounts and taxes before you go")}
      more={[
        { href: CONVERTER, label: tr("Crypto converter") },
        { href: ACCOUNT_LOCKED, label: tr("My exchange locked my account") },
      ]}
    >
      <CasePicker question="Which country are you leaving?" cases={MOVING_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(MOVING_CHECKED))}{" "}
          {tr(
            "This is no tax advice. With larger amounts, ask an adviser who knows both countries."
          )}
        </p>
      </CasePicker>
      <Panel title={tr("Before you go, wherever you live")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {BEFORE_MOVING.map((step) => (
            <li key={step}>{tr(step)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
