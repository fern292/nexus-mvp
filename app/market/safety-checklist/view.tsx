"use client";

import Link from "next/link";
import { useId } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, secondaryButton } from "@/components/ui";
import { type Part, PARTS, SAFETY, type SafetyStep, STEPS } from "@/lib/safety-steps";
import { useSafetySteps } from "@/lib/use-safety-steps";

function Step({ step, isDone, onTurn }: { step: SafetyStep; isDone: boolean; onTurn: () => void }) {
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
        className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer font-medium">
          {tr(step.text)}
        </label>
        <p id={`${id}-how`} className="mt-1 text-[0.9375rem] text-soft">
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

/** What someone can do against theft and loss. What they tick never leaves the browser. */
export function SafetyView() {
  const tr = useTr();
  const { done, turn, clear } = useSafetySteps();
  const next = STEPS.find((s) => !done.has(s.id));
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Crypto safety checklist")}
        subtitle={tr("Simple steps so that nobody can take your coins, and you can't lose them")}
      >
        <ShareLink path={SAFETY} title={tr("Crypto safety checklist")} />
      </PageHeader>
      <section aria-label={tr("How far you are")} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
        <h2 aria-live="polite" className="text-2xl font-semibold">
          {next ? tr("{0} of {1} done", done.size, STEPS.length) : tr("All done. Well protected!")}
        </h2>
        <div aria-hidden className="h-2.5 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent transition-[width] motion-reduce:transition-none"
            style={{ width: `${(done.size / STEPS.length) * 100}%` }}
          />
        </div>
        <p className="text-soft">
          {next
            ? tr("Next: {0}", tr(next.text))
            : tr("Look at this list again once a year, and when you get a new phone or computer.")}
        </p>
        <p className="text-sm text-mute">
          {tr("What you tick stays on this device. Nobody else can see it.")}
        </p>
        {done.size > 0 && (
          <button onClick={clear} className={secondaryButton}>
            {tr("Start again")}
          </button>
        )}
      </section>
      {(Object.keys(PARTS) as Part[]).map((part) => (
        <section key={part} aria-labelledby={`part-${part}`} className={`${cardClass} p-5 sm:p-6`}>
          <h2 id={`part-${part}`} className="text-lg font-medium">
            {tr(PARTS[part])}
          </h2>
          <ul className="divide-y divide-line">
            {STEPS.filter((s) => s.part === part).map((step) => (
              <Step
                key={step.id}
                step={step}
                isDone={done.has(step.id)}
                onTurn={() => turn(step.id)}
              />
            ))}
          </ul>
        </section>
      ))}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/guides" className={linkClass}>
          {tr("Short guides")}
        </Link>
        <Link href="/tools" className={linkClass}>
          {tr("All tools")}
        </Link>
      </nav>
    </div>
  );
}
