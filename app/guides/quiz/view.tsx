"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, primaryButton, secondaryButton } from "@/components/ui";
import { LEARN } from "@/lib/lessons";
import { praise, QUESTIONS, QUIZ, type QuizQuestion } from "@/lib/quiz";

function Answers({
  question,
  chosen,
  onChoose,
}: {
  question: QuizQuestion;
  chosen: number | undefined;
  onChoose: (answer: number) => void;
}) {
  const tr = useTr();
  const isDone = chosen !== undefined;
  return (
    <ul className="space-y-2">
      {question.answers.map((answer, i) => {
        const isRight = isDone && i === question.right;
        const isWrong = i === chosen && !isRight;
        return (
          <li key={answer}>
            <button
              onClick={() => onChoose(i)}
              disabled={isDone}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-raised p-4 text-left text-ink enabled:hover:border-accent ${
                isRight ? "border-gain" : isWrong ? "border-loss" : "border-edge"
              }`}
            >
              <span>{tr(answer)}</span>
              {isRight && (
                <span className="flex shrink-0 items-center gap-1 text-base text-gain">
                  <Icon name="check" className="h-5 w-5" />
                  {tr("Right")}
                </span>
              )}
              {isWrong && <span className="shrink-0 text-base text-loss">{tr("Your answer")}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Result({ chosen, onAgain }: { chosen: number[]; onAgain: () => void }) {
  const tr = useTr();
  const missed = QUESTIONS.filter((q, i) => chosen[i] !== q.right);
  const right = QUESTIONS.length - missed.length;
  return (
    <section aria-label={tr("Your result")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-2xl font-semibold">
        {tr("{0} of {1} questions right", right, QUESTIONS.length)}
      </h2>
      <p className="text-soft">{tr(praise(right))}</p>
      {missed.length > 0 && (
        <>
          <h3 className="font-semibold">{tr("Good to read again")}</h3>
          <ul className="space-y-3 text-base">
            {missed.map((q) => (
              <li key={q.id}>
                <p className="font-medium">{tr(q.question)}</p>
                <p className="text-soft">
                  {tr(q.answers[q.right])}. {tr(q.why)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-base">
        <Link href={LEARN} className={primaryButton}>
          {tr("Learn crypto in 10 minutes")}
        </Link>
        <button onClick={onAgain} className={secondaryButton}>
          {tr("Do it again")}
        </button>
      </div>
    </section>
  );
}

/** Ten questions, one after the other. What someone answers stays on the page. */
export function QuizView() {
  const tr = useTr();
  const [chosen, setChosen] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const isFirst = useRef(true);
  // Whoever can't see the page hears the next question.
  useEffect(() => {
    if (isFirst.current) isFirst.current = false;
    else heading.current?.focus();
  }, [at]);
  const question = QUESTIONS[at];
  const answer = chosen[at];
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <Link href="/guides" className={`${linkClass} inline-flex items-center gap-1 text-base`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Short guides")}
      </Link>
      <PageHeader
        title={tr("A short crypto quiz")}
        subtitle={tr("Ten questions, with a plain explanation after each one")}
      >
        <ShareLink path={QUIZ} title={tr("A short crypto quiz")} />
      </PageHeader>
      {question ? (
        <section aria-labelledby="question" className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          <div>
            <p className="text-base text-mute">
              {tr("Question {0} of {1}", at + 1, QUESTIONS.length)}
            </p>
            <h2
              id="question"
              ref={heading}
              tabIndex={-1}
              className="text-2xl font-semibold outline-none"
            >
              {tr(question.question)}
            </h2>
          </div>
          <Answers
            question={question}
            chosen={answer}
            onChoose={(i) => setChosen([...chosen.slice(0, at), i])}
          />
          <div aria-live="polite">
            {answer !== undefined && (
              <p className="text-soft">
                <strong
                  className={`font-semibold ${answer === question.right ? "text-gain" : "text-warn"}`}
                >
                  {answer === question.right ? tr("That's right.") : tr("Not quite.")}
                </strong>{" "}
                {tr(question.why)}
              </p>
            )}
          </div>
          {answer !== undefined && (
            <button onClick={() => setAt(at + 1)} className={`${primaryButton} text-base`}>
              {at + 1 < QUESTIONS.length ? tr("Next question") : tr("See your result")}
            </button>
          )}
        </section>
      ) : (
        <Result
          chosen={chosen}
          onAgain={() => {
            setChosen([]);
            setAt(0);
          }}
        />
      )}
    </div>
  );
}
