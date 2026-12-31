"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { cardClass, linkClass, Panel, secondaryButton } from "@/components/ui";
import { MOVE_OFF, MOVE_STEPS, type MoveStep, USUAL_NETWORKS } from "@/lib/move-off-exchange";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { WRONG_ADDRESS } from "@/lib/wrong-address";

function Step({
  step,
  number,
  isDone,
  onTurn,
}: {
  step: MoveStep;
  number: number;
  isDone: boolean;
  onTurn: () => void;
}) {
  const tr = useTr();
  const id = useId();
  return (
    <li className="flex items-start gap-3 py-4">
      <input
        id={id}
        type="checkbox"
        checked={isDone}
        onChange={onTurn}
        aria-describedby={`${id}-how`}
        className="mt-1 h-5 w-5 shrink-0 accent-accent"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-lg font-medium">
          {`${number}. ${tr(step.text)}`}
        </label>
        <p id={`${id}-how`} className="mt-1 max-w-prose text-soft">
          {tr(step.how)}
        </p>
        {step.link && (
          <Link href={step.link.href} className={`${linkClass} mt-1 inline-block py-1`}>
            {tr(step.link.label)}
          </Link>
        )}
      </div>
    </li>
  );
}

/** From an exchange to a wallet of one's own, one step at a time. */
export function MoveOffView() {
  const tr = useTr();
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const next = MOVE_STEPS.find((s) => !done.has(s.id));
  const turn = (id: string) => {
    const after = new Set(done);
    if (!after.delete(id)) after.add(id);
    setDone(after);
  };
  return (
    <MarketPage
      path={MOVE_OFF}
      title={tr("Move my coins off an exchange")}
      subtitle={tr("To a wallet of your own, with a small test first so that nothing gets lost")}
      more={[
        { href: WRONG_ADDRESS, label: tr("I sent coins to the wrong place") },
        { href: "/guides", label: tr("Short guides") },
      ]}
    >
      <section aria-label={tr("The steps")} className={`${cardClass} p-5 sm:p-6`}>
        <p aria-live="polite" className="text-lg font-medium text-accent">
          {next ? tr("Next: {0}", tr(next.text)) : tr("All done. Your coins are yours alone now.")}
        </p>
        <ol className="divide-y divide-line">
          {MOVE_STEPS.map((step, i) => (
            <Step
              key={step.id}
              step={step}
              number={i + 1}
              isDone={done.has(step.id)}
              onTurn={() => turn(step.id)}
            />
          ))}
        </ol>
        {done.size > 0 && (
          <button onClick={() => setDone(new Set())} className={secondaryButton}>
            {tr("Start again")}
          </button>
        )}
      </section>
      <Panel title={tr("Which network?")}>
        <dl className="max-w-prose space-y-3">
          {USUAL_NETWORKS.map(({ coin, text }) => (
            <div key={coin}>
              <dt className="font-medium">{coin}</dt>
              <dd className="text-soft">{tr(text)}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "Coins you bought with a card or a bank transfer can be locked for a few days. That is normal."
            )}
          </li>
          <li>
            {tr(
              "The exchange may ask whose wallet it is. Many countries require that, and you can say that it is your own."
            )}
          </li>
          <li>
            {tr(
              "Is someone telling you to move your coins, because they are in danger or to a “safe wallet” they gave you? Stop. That is a scam."
            )}{" "}
            <Link href={SCAM_CHECK} className={linkClass}>
              {tr("Is this a crypto scam?")}
            </Link>
          </li>
        </ul>
      </Panel>
    </MarketPage>
  );
}
