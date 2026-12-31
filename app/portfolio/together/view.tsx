"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { CHECKUP_DAYS } from "@/lib/checkup-notes";
import { errorMessage, useApi } from "@/lib/client-api";
import { type Bond, bondOf, COMPARED, type Pair, type Together } from "@/lib/together";

const SHOWN = 5;

const TITLES: Record<Bond, string> = {
  one: "Your coins move almost as one.",
  mostly: "Your coins mostly move together.",
  little: "Your coins move together a little.",
  own: "Your coins go their own way.",
};
const MEANINGS: Record<Bond, string> = {
  one: "Having several of them hardly spreads your risk. When one falls, expect the others to fall too.",
  mostly: "They spread your risk less than it looks. On a bad day most of them fall.",
  little:
    "They spread your risk somewhat, but don't count on it. In a crash nearly all coins fall.",
  own: "That spreads your risk, for now. In a crash nearly all coins still fall together.",
};
const BONDS: Record<Bond, string> = {
  one: "Almost as one",
  mostly: "Mostly together",
  little: "A little",
  own: "Its own way",
};

function Headline({ answer, score }: { answer: Together; score: number }) {
  const tr = useTr();
  const { worst, stableShare } = answer;
  const bond = bondOf(score);
  return (
    <section aria-label={tr("In short")} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
      <h2 className="text-2xl font-semibold">{tr(TITLES[bond])}</h2>
      <p className="max-w-prose text-soft">{tr(MEANINGS[bond])}</p>
      {worst && (
        <p className="max-w-prose text-[0.9375rem] text-soft">
          {tr(
            "On their worst day of the last {0}, {1}, {2} of these {3} coins fell.",
            CHECKUP_DAYS,
            tr.day(worst.day),
            worst.fell,
            worst.of
          )}
        </p>
      )}
      <p className="max-w-prose text-[0.9375rem] text-mute">
        {stableShare > 0
          ? tr(
              "{0}% of what you have is in stablecoins. They stay close to $1, so they do soften a fall.",
              Math.round(stableShare)
            )
          : tr("You have no stablecoins, which would soften a fall.")}
      </p>
    </section>
  );
}

function Pairs({ title, pairs }: { title: string; pairs: Pair[] }) {
  const tr = useTr();
  return (
    <Panel title={title}>
      <ul className="divide-y divide-line">
        {pairs.map(({ a, b, score, sameDays, days }) => (
          <li
            key={`${a.contract} ${b.contract}`}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-[0.9375rem]"
          >
            <span className="min-w-0 break-words font-medium">
              {tr("{0} and {1}", a.name, b.name)}
            </span>
            <span className="text-sm text-mute">
              {tr("Went the same way on {0} of {1} days", sameDays, days)} ·{" "}
              {tr(BONDS[bondOf(score)])}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Result({ answer, score }: { answer: Together; score: number }) {
  const tr = useTr();
  const { coins, pairs } = answer;
  return (
    <>
      <Headline answer={answer} score={score} />
      {coins.length > 2 && (
        <Panel title={tr("Each coin next to the others")}>
          <ul className="divide-y divide-line">
            {coins.map(({ coin, score: own }) => (
              <li key={coin.contract} className="flex items-center gap-3 py-3 text-[0.9375rem]">
                <TokenMark contract={coin.contract} coinId={coin.id} />
                <span className="min-w-0 flex-1 truncate font-medium">{coin.name}</span>
                <span className="shrink-0 text-mute">{tr(BONDS[bondOf(own)])}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <Pairs
        title={pairs.length > SHOWN ? tr("The most alike") : tr("Two by two")}
        pairs={pairs.slice(0, SHOWN)}
      />
      {pairs.length > SHOWN && (
        <Pairs
          title={tr("The least alike")}
          pairs={pairs.slice(Math.max(SHOWN, pairs.length - SHOWN)).toReversed()}
        />
      )}
    </>
  );
}

/** Whether having several coins really spreads the risk. */
export function TogetherView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Together }>("/api/together");
  const answer = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Do my coins move together?")}
        subtitle={tr("Whether your coins spread your risk, or all fall at once.")}
      />
      {error && !answer ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !answer ? (
        <Skeleton className="h-96" />
      ) : answer.score === null ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "This needs at least two coins with a known price over the last months. Stablecoins don't count."
          )}
        </p>
      ) : (
        <Result answer={answer} score={answer.score} />
      )}
      <Panel title={tr("How this is worked out")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Folioheron compares how the prices of your {0} largest coins changed from day to day over the last {1} days. Coins you have more of count for more.",
              COMPARED,
              CHECKUP_DAYS
            )}
          </li>
          <li>{tr("The next months can be different. This isn't advice to buy or sell.")}</li>
        </ul>
      </Panel>
    </div>
  );
}
