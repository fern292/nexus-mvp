"use client";

import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, linkClass, Notice } from "@/components/ui";
import { FREE_CASES, FREE_COIN, type FreeCase, VERDICTS } from "@/lib/free-coin";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { WALLET_ASKS } from "@/lib/wallet-asks";

const TONES: Record<FreeCase["verdict"], Remark["tone"]> = {
  maybe: "good",
  careful: "careful",
  scam: "stop",
};

/** Whether coins that cost nothing are a gift or bait. */
export function FreeCoinsView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const found = FREE_CASES.find((c) => c.id === picked);
  return (
    <MarketPage
      path={FREE_COIN}
      title={tr("Is this free coin real?")}
      subtitle={tr("Gifts, prizes and coins that show up on their own")}
      more={[
        { href: WALLET_ASKS, label: tr("What is my wallet asking me?") },
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne
          question="How did it come to you?"
          options={FREE_CASES}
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
                      tone: TONES[found.verdict],
                      title: tr(VERDICTS[found.verdict]),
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
          <Notice tone="warning">
            {tr(
              "Three things are never part of a real gift: sending coins first, typing in your recovery phrase, and having to hurry."
            )}
          </Notice>
        </div>
      </div>
    </MarketPage>
  );
}
