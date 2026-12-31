"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps } from "@/components/MarketPage";
import { Notice, Panel } from "@/components/ui";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { MET_CASES, MET_ONLINE, MET_PATTERN, MET_WARNING } from "@/lib/met-online";
import { SCAM_CHECK } from "@/lib/scam-signs";

export function MetOnlineView() {
  const tr = useTr();
  return (
    <MarketPage
      path={MET_ONLINE}
      title={tr("Someone I met online wants me to invest")}
      subtitle={tr("How this scam usually goes, and what to do at each step")}
      more={[
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
        { href: CHECK_WEBSITE, label: tr("Is this website real?") },
      ]}
    >
      <CasePicker question="How far has it gone?" cases={MET_CASES}>
        <Notice tone="warning">{tr(MET_WARNING)}</Notice>
      </CasePicker>
      <Panel title={tr("How it usually goes")}>
        <NumberedSteps steps={MET_PATTERN} />
      </Panel>
    </MarketPage>
  );
}
