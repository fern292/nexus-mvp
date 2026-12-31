"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, OutsideLink, PickOne } from "@/components/MarketPage";
import { cardClass, linkClass, Notice } from "@/components/ui";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { SCAMMED } from "@/lib/scammed";
import {
  CASES,
  CHANCES,
  RECOVERY_CHECKED,
  RECOVERY_PAGES,
  WRONG_ADDRESS,
  type WrongCase,
} from "@/lib/wrong-address";

const LOOKS: Record<WrongCase["chance"], { icon: IconName; ink: string }> = {
  good: { icon: "check", ink: "text-gain" },
  maybe: { icon: "warning", ink: "text-warn" },
  low: { icon: "close", ink: "text-loss" },
};

function CaseAnswer({ found }: { found: WrongCase }) {
  const tr = useTr();
  const { icon, ink } = LOOKS[found.chance];
  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Icon name={icon} className={`mt-1 h-6 w-6 shrink-0 ${ink}`} />
        <div>
          <h2 className="text-2xl font-semibold">{tr(CHANCES[found.chance])}</h2>
          <p className="mt-1 max-w-prose text-soft">{tr(found.answer)}</p>
        </div>
      </div>
      <NumberedSteps steps={found.steps} />
      {found.link && (
        <p>
          <Link href={found.link.href} className={linkClass}>
            {tr(found.link.label)}
          </Link>
        </p>
      )}
      {found.isAtExchange && (
        <div>
          <h3 className="font-medium">{tr("What exchanges say about it")}</h3>
          <ul className="flex flex-wrap gap-x-6">
            {RECOVERY_PAGES.map(({ name, url }) => (
              <li key={name}>
                <OutsideLink href={url}>{name}</OutsideLink>
              </li>
            ))}
          </ul>
          <p className="text-sm text-mute">
            {tr("Checked on {0}. Things may have changed since.", tr.day(RECOVERY_CHECKED))}
          </p>
        </div>
      )}
    </div>
  );
}

/** Whether coins that went astray can come back, and who could help. */
export function WrongAddressView() {
  const tr = useTr();
  const [picked, setPicked] = useState<string>();
  const found = CASES.find((c) => c.id === picked);
  return (
    <MarketPage
      path={WRONG_ADDRESS}
      title={tr("I sent coins to the wrong place")}
      subtitle={tr("Whether you can get them back, and whom to ask")}
      more={[
        { href: SCAMMED, label: tr("I was scammed, what now?") },
        { href: MOVE_OFF, label: tr("Move my coins off an exchange") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PickOne question="What happened?" options={CASES} picked={picked} onPick={setPicked} />
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} p-5 sm:p-6`}
          >
            {found ? (
              <CaseAnswer found={found} />
            ) : (
              <p className="text-soft">{tr("Pick what fits best, and the answer appears here.")}</p>
            )}
          </section>
          <Notice tone="warning">
            {tr(
              "Anyone who offers to bring your coins back for a fee is a scammer, also if they know all about your case. What you sent is there for everyone to see."
            )}
          </Notice>
        </div>
      </div>
    </MarketPage>
  );
}
