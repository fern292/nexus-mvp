"use client";

import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, OutsideLink, PickOne } from "@/components/MarketPage";
import { cardClass, linkClass, Notice, Panel } from "@/components/ui";
import { BRIDGES_CHECKED, CHANGE_NETWORK, NETWORK_WAYS, WAITS_BACK } from "@/lib/change-network";
import { NETWORK_FEES } from "@/lib/fee-list";
import { WRONG_ADDRESS } from "@/lib/wrong-address";

/** How coins get from one network to another without getting lost. */
export function ChangeNetworkView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const way = NETWORK_WAYS.find((w) => w.id === picked);
  return (
    <MarketPage
      path={CHANGE_NETWORK}
      title={tr("Move coins to another network")}
      subtitle={tr("The safe way for each case, and how long it takes")}
      more={[
        { href: NETWORK_FEES, label: tr("What does it cost to send right now?") },
        { href: WRONG_ADDRESS, label: tr("I sent coins to the wrong place") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne
          question="What do you want to do?"
          options={NETWORK_WAYS}
          picked={picked}
          onPick={setPicked}
        />
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} space-y-4 p-5 sm:p-6`}
          >
            {way ? (
              <>
                <h2 className="max-w-prose text-lg font-medium">{tr(way.answer)}</h2>
                <NumberedSteps steps={way.steps} />
                {way.link && (
                  <p>
                    <Link href={way.link.href} className={linkClass}>
                      {tr(way.link.label)}
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
            )}
          </section>
          <Notice tone="warning">
            {tr(
              "Never just send coins to an exchange on a network it doesn't take. They can be lost for good."
            )}
          </Notice>
        </div>
      </div>
      <Panel title={tr("Back to Ethereum with the official bridge")}>
        <ul className="divide-y divide-line">
          {WAITS_BACK.map(({ name, days, url }) => (
            <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
              <OutsideLink href={url}>{name}</OutsideLink>
              <span className="tabular-nums">{tr("{0} days", days)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(BRIDGES_CHECKED))}
        </p>
      </Panel>
    </MarketPage>
  );
}
