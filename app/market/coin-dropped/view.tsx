"use client";

import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, linkClass, Notice } from "@/components/ui";
import { CHANGE_NETWORK } from "@/lib/change-network";
import {
  COIN_DROPPED,
  DROPPED_CASES,
  DROPPED_WARNING,
  type DroppedCase,
  HURRY,
} from "@/lib/coin-dropped";
import { STILL_ALIVE } from "@/lib/still-alive";

const TONES: Record<DroppedCase["hurry"], Remark["tone"]> = {
  time: "good",
  soon: "careful",
  now: "stop",
};

/** What is left to do when an exchange doesn't want a coin any more. */
export function CoinDroppedView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const found = DROPPED_CASES.find((c) => c.id === picked);
  return (
    <MarketPage
      path={COIN_DROPPED}
      title={tr("My exchange is dropping my coin")}
      subtitle={tr("What to do, and how much time you have")}
      more={[
        { href: CHANGE_NETWORK, label: tr("Move coins to another network") },
        { href: STILL_ALIVE, label: tr("Is this coin still alive?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne
          question="How far is it?"
          options={DROPPED_CASES}
          picked={picked}
          onPick={setPicked}
        />
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} space-y-4 p-5 sm:p-6`}
          >
            {found ? (
              <>
                <Remarks
                  remarks={[
                    {
                      tone: TONES[found.hurry],
                      title: tr(HURRY[found.hurry]),
                      text: tr(found.answer),
                    },
                  ]}
                />
                <NumberedSteps steps={found.steps} />
                {found.link && (
                  <p>
                    <Link href={found.link.href} className={linkClass}>
                      {tr(found.link.label)}
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
            )}
          </section>
          <Notice tone="warning">{tr(DROPPED_WARNING)}</Notice>
        </div>
      </div>
    </MarketPage>
  );
}
