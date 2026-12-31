"use client";

import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink, PickOne } from "@/components/MarketPage";
import { Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { STAKING } from "@/lib/staking";
import { UNSTAKE, UNSTAKE_RULES, UNSTAKING, WAITS_CHECKED } from "@/lib/unstake";

const OPTIONS = UNSTAKING.map(({ id, name }) => ({ id, text: name }));

/** How long staked coins take to come back. */
export function UnstakeView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const coin = UNSTAKING.find((c) => c.id === picked);
  return (
    <MarketPage
      path={UNSTAKE}
      title={tr("Can I get my staked coins back?")}
      subtitle={tr("How long each coin stays locked, and what can go wrong")}
      more={[
        { href: STAKING, label: tr("Staking calculator") },
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne
          question="Which coin is staked?"
          options={OPTIONS}
          picked={picked}
          onPick={setPicked}
        />
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} space-y-4 p-5 sm:p-6`}
          >
            {coin ? (
              <>
                <Remarks
                  remarks={[{ tone: coin.tone, title: tr(coin.wait), text: tr(coin.text) }]}
                />
                <div>
                  <OutsideLink href={coin.source}>
                    {tr("Read more about {0} at {1}", coin.name, new URL(coin.source).hostname)}
                  </OutsideLink>
                  <p className="text-sm text-mute">
                    {tr("Checked on {0}. Things may have changed since.", tr.day(WAITS_CHECKED))}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
            )}
          </section>
          <Panel title={tr("Good to know")}>
            <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
              {UNSTAKE_RULES.map((rule) => (
                <li key={rule}>{tr(rule)}</li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </MarketPage>
  );
}
