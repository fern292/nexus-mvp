"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Notice } from "@/components/ui";
import { LOST_CASES, LOST_DEVICE, LOST_WARNING } from "@/lib/lost-device";
import { SAFETY } from "@/lib/safety-steps";
import { SCAMMED } from "@/lib/scammed";

export function LostDeviceView() {
  const tr = useTr();
  return (
    <MarketPage
      path={LOST_DEVICE}
      title={tr("My phone or wallet was lost or stolen")}
      subtitle={tr("What to do in the first hour, in the right order")}
      more={[
        { href: SCAMMED, label: tr("I was scammed, what now?") },
        { href: SAFETY, label: tr("Crypto safety checklist") },
      ]}
    >
      <CasePicker question="What is gone?" cases={LOST_CASES}>
        <Notice tone="warning">{tr(LOST_WARNING)}</Notice>
      </CasePicker>
    </MarketPage>
  );
}
