"use client";

import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, linkClass, Notice } from "@/components/ui";
import { FREE_COIN } from "@/lib/free-coin";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { ASKS, RISKS, WALLET_ASKS, type WalletAsk } from "@/lib/wallet-asks";

const TONES: Record<WalletAsk["risk"], Remark["tone"]> = {
  low: "good",
  high: "careful",
  never: "stop",
};

function AskAnswer({ ask }: { ask: WalletAsk }) {
  const tr = useTr();
  return (
    <div className="space-y-5">
      <Remarks
        remarks={[{ tone: TONES[ask.risk], title: tr(RISKS[ask.risk]), text: tr(ask.means) }]}
      />
      <dl className="max-w-prose space-y-4">
        {ask.yes && (
          <div>
            <dt className="font-medium">{tr("Fine when")}</dt>
            <dd className="text-soft">{tr(ask.yes)}</dd>
          </div>
        )}
        <div>
          <dt className="font-medium">{tr("Say no when")}</dt>
          <dd className="text-soft">{tr(ask.no)}</dd>
        </div>
      </dl>
      {ask.link && (
        <p>
          <Link href={ask.link.href} className={linkClass}>
            {tr(ask.link.label)}
          </Link>
        </p>
      )}
    </div>
  );
}

/** What the messages of a wallet mean, and when to say no. */
export function WalletAsksView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const ask = ASKS.find((a) => a.id === picked);
  return (
    <MarketPage
      path={WALLET_ASKS}
      title={tr("What is my wallet asking me?")}
      subtitle={tr("Read what a message means before you confirm it")}
      more={[
        { href: FREE_COIN, label: tr("Is this free coin real?") },
        { href: ALL_PERMISSIONS, label: tr("Which apps can still move my coins?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne question="What does it say?" options={ASKS} picked={picked} onPick={setPicked} />
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} p-5 sm:p-6`}
          >
            {ask ? (
              <AskAnswer ask={ask} />
            ) : (
              <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
            )}
          </section>
          <Notice tone="warning">
            {tr(
              "If you aren't sure, say no. Nothing is lost by it, and you can always do it again later. A website that hurries you is a reason to leave."
            )}
          </Notice>
        </div>
      </div>
    </MarketPage>
  );
}
