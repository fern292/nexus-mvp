"use client";

import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Panel } from "@/components/ui";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { ORDER_CASES, ORDER_MISTAKES, ORDER_TYPES } from "@/lib/order-types";
import { PRACTICE } from "@/lib/practice";

export function OrderTypesView() {
  const tr = useTr();
  return (
    <MarketPage
      path={ORDER_TYPES}
      title={tr("Which kind of order should I use?")}
      subtitle={tr("Right away, at a price you set, or by itself if the price falls")}
      more={[
        { href: PRACTICE, label: tr("Practice with pretend money") },
        { href: BORROWED_TRADING, label: tr("Trading with borrowed money") },
      ]}
    >
      <CasePicker question="What do you want to do?" cases={ORDER_CASES} />
      <Panel title={tr("Mistakes that cost the most")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {ORDER_MISTAKES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
        <p className="mt-3 max-w-prose text-[0.9375rem] text-soft">
          {tr(
            "You place orders at your exchange. Folioheron never buys or sells anything for you."
          )}
        </p>
      </Panel>
    </MarketPage>
  );
}
