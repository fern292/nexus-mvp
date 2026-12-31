"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, primaryButton } from "@/components/ui";
import { LEARN, type Lesson, LESSONS } from "@/lib/lessons";
import { QUIZ } from "@/lib/quiz";
import { SAFETY } from "@/lib/safety-steps";
import { WORD_LIST } from "@/lib/word-list";

function Question({
  lesson,
  chosen,
  onChoose,
}: {
  lesson: Lesson;
  chosen: number | undefined;
  onChoose: (answer: number) => void;
}) {
  const tr = useTr();
  const isRight = chosen === lesson.right;
  return (
    <fieldset className="rounded-2xl bg-raised p-4 sm:p-5">
      <legend className="float-left mb-2 font-medium">{tr(lesson.question)}</legend>
      <div className="clear-both space-y-1">
        {lesson.answers.map((answer, i) => (
          <label key={answer} className="flex cursor-pointer items-start gap-3 py-2">
            <input
              type="radio"
              name={lesson.id}
              checked={chosen === i}
              onChange={() => onChoose(i)}
              className="mt-1.5 h-5 w-5 shrink-0 accent-accent"
            />
            <span>{tr(answer)}</span>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {chosen !== undefined && (
          <p className="mt-3 text-base text-soft">
            <strong className={`font-semibold ${isRight ? "text-gain" : "text-warn"}`}>
              {isRight ? tr("That's right.") : tr("Not quite. Try another answer.")}
            </strong>{" "}
            {isRight && tr(lesson.why)}
          </p>
        )}
      </div>
    </fieldset>
  );
}

/** Six short lessons for someone who knows nothing yet. What they answer stays on the page. */
export function LearnView() {
  const tr = useTr();
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const right = LESSONS.filter((l) => chosen[l.id] === l.right).length;
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <Link href="/guides" className={`${linkClass} inline-flex items-center gap-1 text-base`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Short guides")}
      </Link>
      <PageHeader
        title={tr("Learn crypto in 10 minutes")}
        subtitle={tr("Six short lessons for complete beginners, with one question each")}
      >
        <ShareLink path={LEARN} title={tr("Learn crypto in 10 minutes")} />
      </PageHeader>
      {LESSONS.map((lesson, i) => (
        <section
          key={lesson.id}
          aria-labelledby={`lesson-${lesson.id}`}
          className={`${cardClass} space-y-4 p-5 sm:p-6`}
        >
          <div>
            <p className="text-base text-mute">{tr("Lesson {0} of {1}", i + 1, LESSONS.length)}</p>
            <h2 id={`lesson-${lesson.id}`} className="text-2xl font-semibold">
              {tr(lesson.title)}
            </h2>
          </div>
          {lesson.text.map((text) => (
            <p key={text} className="text-soft">
              {tr(text)}
            </p>
          ))}
          <Question
            lesson={lesson}
            chosen={chosen[lesson.id]}
            onChoose={(answer) => setChosen({ ...chosen, [lesson.id]: answer })}
          />
          <Link href={lesson.more.href} className={`${linkClass} inline-block text-base`}>
            {tr("Read more")}: {tr(lesson.more.label)}
          </Link>
        </section>
      ))}
      <section aria-labelledby="learned" className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <h2 id="learned" aria-live="polite" className="text-2xl font-semibold">
          {right === LESSONS.length
            ? tr("All six right. Now you know the basics!")
            : tr("{0} of {1} questions right", right, LESSONS.length)}
        </h2>
        <p className="text-soft">
          {tr("Want to look around first? The demo has pretend coins at real prices.")}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-base">
          <Link href="/" className={primaryButton}>
            {tr("Look at the demo")}
          </Link>
          <Link href={QUIZ} className={linkClass}>
            {tr("A short crypto quiz")}
          </Link>
          <Link href={SAFETY} className={linkClass}>
            {tr("Crypto safety checklist")}
          </Link>
          <Link href={WORD_LIST} className={linkClass}>
            {tr("Crypto words, explained simply")}
          </Link>
        </div>
      </section>
    </div>
  );
}
