"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { ACCOUNT_LOCKED, COMPLAIN_AT, COMPLAIN_CHECKED, LOCKED_CASES } from "@/lib/account-locked";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { MOVE_OFF } from "@/lib/move-off-exchange";

export function AccountLockedView() {
  const tr = useTr();
  return (
    <MarketPage
      path={ACCOUNT_LOCKED}
      title={tr("My exchange locked my account")}
      subtitle={tr("Why it happens, what to send, and where to complain")}
      more={[
        { href: COIN_DROPPED, label: tr("My exchange is dropping my coin") },
        { href: MOVE_OFF, label: tr("Move my coins off an exchange") },
      ]}
    >
      <CasePicker question="What does the exchange say?" cases={LOCKED_CASES} />
      <Panel title={tr("If it doesn't answer")}>
        <ul className="grid gap-5 md:grid-cols-3">
          {COMPLAIN_AT.map(({ where, text, label, url }) => (
            <li key={where} className="min-w-0">
              <h3 className="font-medium">{tr(where)}</h3>
              <p className="text-[0.9375rem] text-soft">{tr(text)}</p>
              {url && <OutsideLink href={url}>{tr(label)}</OutsideLink>}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(COMPLAIN_CHECKED))}
        </p>
      </Panel>
    </MarketPage>
  );
}
