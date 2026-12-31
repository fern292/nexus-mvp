"use client";

import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, PickOne } from "@/components/MarketPage";
import { Remarks } from "@/components/Remarks";
import { cardClass } from "@/components/ui";
import { SAFETY } from "@/lib/safety-steps";
import { DOORS, nextDoor, SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { LOST_DEVICE } from "@/lib/lost-device";

/** Which account to secure first. What someone answers never leaves the page. */
export function SecureAccountsView() {
  const tr = useTr();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { open, strong, isDone } = nextDoor(answers);
  return (
    <MarketPage
      path={SECURE_ACCOUNTS}
      title={tr("Secure my accounts")}
      subtitle={tr("Email, phone number, passwords and exchange, in the right order")}
      more={[
        { href: SAFETY, label: tr("Crypto safety checklist") },
        { href: LOST_DEVICE, label: tr("My phone or wallet was lost or stolen") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          {DOORS.map(({ id, question, options }) => (
            <PickOne
              key={id}
              question={question}
              options={options}
              picked={answers[id]}
              onPick={(picked) => setAnswers((all) => ({ ...all, [id]: picked }))}
            />
          ))}
        </div>
        <section
          aria-label={tr("The answer")}
          aria-live="polite"
          className={`${cardClass} space-y-4 p-5 sm:p-6 lg:sticky lg:top-6`}
        >
          {open ? (
            <>
              <Remarks
                remarks={[{ tone: "careful", title: tr(open.title), text: tr(open.answer) }]}
              />
              <NumberedSteps steps={open.steps} />
              <p className="text-soft">
                {tr("Done? Change your answer, and the next step appears.")}
              </p>
            </>
          ) : isDone ? (
            <Remarks
              remarks={[
                {
                  tone: "good",
                  title: tr("All four are well locked"),
                  text: tr("Look at them again in a year, or when you get a new phone."),
                },
              ]}
            />
          ) : (
            <p className="text-soft">
              {tr("Answer the questions, and what to do first appears here.")}
            </p>
          )}
          <p className="text-sm text-mute">
            {tr("{0} of {1} done", strong, DOORS.length)}.{" "}
            {tr("Your answers stay on this page. Nobody else sees them.")}
          </p>
        </section>
      </div>
    </MarketPage>
  );
}
