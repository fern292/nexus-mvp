"use client";

import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, linkClass, Panel, secondaryButton } from "@/components/ui";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import {
  BAD_SIGNS,
  GOOD_SIGNS,
  judgeExchange,
  REGISTERS,
  type Trust,
  TRUST_CHECKED,
  TRUST_EXCHANGE,
  TRUST_NOTES,
  type TrustSign,
} from "@/lib/trust-exchange";

const ANSWERS: Record<Trust, Remark> = {
  stop: {
    tone: "stop",
    title: "Don't send any money there",
    text: "One of these is enough. Real exchanges don't work like this.",
  },
  good: {
    tone: "good",
    title: "That looks good",
    text: "You checked what can be checked. Still, only keep there what you want to trade soon.",
  },
  careful: {
    tone: "careful",
    title: "Not yet",
    text: "Check what is missing below before you send more than a small amount.",
  },
  none: {
    tone: "careful",
    title: "Tick what you know for sure",
    text: "What is left shows you what to check.",
  },
};

function Signs({
  title,
  signs,
  ticked,
  onTurn,
}: {
  title: string;
  signs: TrustSign[];
  ticked: ReadonlySet<string>;
  onTurn: (id: string) => void;
}) {
  const tr = useTr();
  return (
    <fieldset className={`${cardClass} min-w-0 p-5 sm:p-6`}>
      <legend className="float-left mb-2 text-lg font-medium">{title}</legend>
      <ul className="clear-both divide-y divide-line">
        {signs.map(({ id, text }) => (
          <li key={id}>
            <label className="flex cursor-pointer items-start gap-3 py-3">
              <input
                type="checkbox"
                checked={ticked.has(id)}
                onChange={() => onTurn(id)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
              />
              <span>{tr(text)}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

/** Whether an exchange can be trusted. Nothing that is ticked here leaves the browser. */
export function TrustExchangeView() {
  const tr = useTr();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const { trust, bad, missing } = judgeExchange(ticked);
  const { tone, title, text } = ANSWERS[trust];
  const shown = trust === "stop" ? bad : missing;
  const turn = (id: string) => {
    const next = new Set(ticked);
    if (!next.delete(id)) next.add(id);
    setTicked(next);
  };
  return (
    <MarketPage
      path={TRUST_EXCHANGE}
      title={tr("Can I trust this exchange?")}
      subtitle={tr("What to check before you open an account or send money")}
      more={[
        { href: CHECK_WEBSITE, label: tr("Is this website real?") },
        { href: EXCHANGE_FEES, label: tr("What will my exchange charge me?") },
      ]}
    >
      {/* On a phone the answer is under two long lists, so what it says stays in sight. */}
      {ticked.size > 0 && (
        <a
          href="#answer"
          className="sticky top-2 z-10 flex items-center gap-3 rounded-2xl bg-raised p-4 shadow-lg ring-1 ring-edge lg:hidden"
        >
          <span className="min-w-0 flex-1 font-medium">{tr(title)}</span>
          <span className={`${linkClass} shrink-0`}>{tr("See why")}</span>
        </a>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Signs
            title={tr("Is one of these true?")}
            signs={BAD_SIGNS}
            ticked={ticked}
            onTurn={turn}
          />
          <Signs
            title={tr("What did you already check?")}
            signs={GOOD_SIGNS}
            ticked={ticked}
            onTurn={turn}
          />
          <p className="text-sm text-mute">{tr("What you tick stays on this device.")}</p>
        </div>
        <section
          id="answer"
          aria-label={tr("The answer")}
          aria-live="polite"
          className={`${cardClass} space-y-4 p-5 scroll-mt-24 sm:p-6 lg:sticky lg:top-6`}
        >
          <Remarks remarks={[{ tone, title: tr(title), text: tr(text ?? "") }]} />
          {shown.length > 0 && (
            <ul className="space-y-3">
              {shown.map((sign) => (
                <li key={sign.id} className="border-l-2 border-line pl-3">
                  <p className="font-medium">{tr(sign.text)}</p>
                  <p className="text-[0.9375rem] text-soft">{tr(sign.why)}</p>
                </li>
              ))}
            </ul>
          )}
          {ticked.size > 0 && (
            <button onClick={() => setTicked(new Set())} className={secondaryButton}>
              {tr("Start again")}
            </button>
          )}
        </section>
      </div>
      <Panel title={tr("Official registers")}>
        <ul className="divide-y divide-line">
          {REGISTERS.map(({ name, url, text: about }) => (
            <li key={name} className="py-3">
              <OutsideLink href={url}>{name}</OutsideLink>
              <p className="text-[0.9375rem] text-soft">{tr(about)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(TRUST_CHECKED))}
        </p>
      </Panel>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {TRUST_NOTES.map((note) => (
            <li key={note}>{tr(note)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
