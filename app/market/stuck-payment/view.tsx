"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Notice } from "@/components/ui";
import { STUCK_CASES, STUCK_PAYMENT, STUCK_WARNING } from "@/lib/stuck-payment";
import { TRANSACTION } from "@/lib/transaction";
import { WRONG_ADDRESS } from "@/lib/wrong-address";

export function StuckPaymentView() {
  const tr = useTr();
  return (
    <MarketPage
      path={STUCK_PAYMENT}
      title={tr("My payment is stuck")}
      subtitle={tr("Why it hasn't arrived, and how to speed it up or cancel it")}
      more={[
        { href: TRANSACTION, label: tr("What is this transaction?") },
        { href: WRONG_ADDRESS, label: tr("I sent coins to the wrong place") },
      ]}
    >
      <CasePicker question="What do you see?" cases={STUCK_CASES}>
        <Notice tone="warning">{tr(STUCK_WARNING)}</Notice>
      </CasePicker>
    </MarketPage>
  );
}
