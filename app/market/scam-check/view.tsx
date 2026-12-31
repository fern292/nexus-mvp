"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, Panel, secondaryButton } from "@/components/ui";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { SCAMMED } from "@/lib/scammed";
import { judge, type ScamAnswer, SCAM_CHECK, SIGNS } from "@/lib/scam-signs";

const ANSWERS: Record<ScamAnswer, { icon: IconName; ink: string; title: string; text: string }> = {
  stop: {
    icon: "close",
    ink: "text-loss",
    title: "Stop. This is almost certainly a scam",
    text: "Don't pay, don't answer and don't click on anything. This is why:",
  },
  likely: {
    icon: "warning",
    ink: "text-loss",
    title: "This looks like a scam",
    text: "Several signs come together here. Don't do anything until you talked with someone you trust.",
  },
  careful: {
    icon: "warning",
    ink: "text-warn",
    title: "Be careful",
    text: "This can be innocent, but many scams start this way.",
  },
  none: {
    icon: "search",
    ink: "text-accent",
    title: "Tick everything that fits",
    text: "If nothing does, that is a good sign but no proof. If something feels wrong, wait and ask someone you trust.",
  },
};

/** Whether an offer looks like a scam. Nothing that is ticked here leaves the browser. */
export function ScamCheckView() {
  const tr = useTr();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const { icon, ink, title, text } = ANSWERS[judge(ticked)];
  const found = SIGNS.filter((s) => ticked.has(s.id));
  const turn = (id: string) => {
    const next = new Set(ticked);
    if (!next.delete(id)) next.add(id);
    setTicked(next);
  };
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Is this a crypto scam?")}
        subtitle={tr("For a message, a call, a website or an offer you aren't sure about")}
      >
        <ShareLink path={SCAM_CHECK} title={tr("Is this a crypto scam?")} />
      </PageHeader>
      {/* On a phone the answer is under a long list, so what it says stays in sight. */}
      {found.length > 0 && (
        <a
          href="#answer"
          className="sticky top-2 z-10 flex items-center gap-3 rounded-2xl bg-raised p-4 shadow-lg ring-1 ring-edge lg:hidden"
        >
          <Icon name={icon} className={`h-5 w-5 shrink-0 ${ink}`} />
          <span className="min-w-0 flex-1 font-medium">{tr(title)}</span>
          <span className={`${linkClass} shrink-0`}>{tr("See why")}</span>
        </a>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <fieldset className={`${cardClass} min-w-0 p-5 sm:p-6`}>
          <legend className="float-left mb-2 text-lg font-medium">{tr("What fits?")}</legend>
          <ul className="clear-both divide-y divide-line">
            {SIGNS.map((sign) => (
              <li key={sign.id}>
                <label className="flex cursor-pointer items-start gap-3 py-3">
                  <input
                    type="checkbox"
                    checked={ticked.has(sign.id)}
                    onChange={() => turn(sign.id)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
                  />
                  <span>{tr(sign.text)}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-mute">{tr("What you tick stays on this device.")}</p>
        </fieldset>
        <section
          id="answer"
          aria-label={tr("The answer")}
          aria-live="polite"
          className={`${cardClass} space-y-4 p-5 scroll-mt-24 sm:p-6 lg:sticky lg:top-6`}
        >
          <div className="flex gap-3">
            <Icon name={icon} className={`mt-1 h-6 w-6 shrink-0 ${ink}`} />
            <div>
              <h2 className="text-2xl font-semibold">{tr(title)}</h2>
              <p className="mt-1 text-soft">{tr(text)}</p>
            </div>
          </div>
          {found.length > 0 && (
            <>
              <ul className="space-y-3">
                {found.map((sign) => (
                  <li key={sign.id} className="border-l-2 border-line pl-3">
                    <p className="font-medium">{tr(sign.text)}</p>
                    <p className="text-[0.9375rem] text-soft">{tr(sign.why)}</p>
                  </li>
                ))}
              </ul>
              <button onClick={() => setTicked(new Set())} className={secondaryButton}>
                {tr("Start again")}
              </button>
            </>
          )}
        </section>
      </div>
      <Panel title={tr("If you already paid or shared something")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>{tr("Stop paying, also when they say that one last payment frees your money.")}</li>
          <li>
            {tr(
              "If someone has your recovery phrase, move what is left to a new wallet with a new phrase right away."
            )}
          </li>
          <li>
            {tr(
              "Call your bank and your exchange. A payment that hasn't gone through yet can sometimes be stopped."
            )}
          </li>
          <li>
            {tr(
              "Keep the messages and addresses, and report it to the police. It happens to careful people too."
            )}
          </li>
        </ul>
        <p className="mt-3">
          <Link href={SCAMMED} className={linkClass}>
            {tr("I was scammed, what now?")}
          </Link>
        </p>
      </Panel>
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/guides/how-to-spot-a-crypto-scam" className={linkClass}>
          {tr("How to spot a crypto scam")}
        </Link>
        <Link href={CHECK_WEBSITE} className={linkClass}>
          {tr("Is this website real?")}
        </Link>
        <Link href={CHECK_ADDRESS} className={linkClass}>
          {tr("Check an address before you send")}
        </Link>
        <Link href="/tools" className={linkClass}>
          {tr("All tools")}
        </Link>
      </nav>
    </div>
  );
}
