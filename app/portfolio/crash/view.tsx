"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { CHECKUP } from "@/lib/checkup-notes";
import { errorMessage, useApi } from "@/lib/client-api";
import { type Crash, type CrashAnswer, guessedShare, leftOf, wayBack } from "@/lib/crash-list";
import { formatPercent } from "@/lib/format";

const STORIES: Record<string, [title: string, text: string]> = {
  "2025": ["The fall since October 2025", "Bitcoin slid for over a year after its record."],
  "2021": [
    "The crash of 2022",
    "Rates rose, and Terra, Celsius and the exchange FTX collapsed one after another.",
  ],
  "2020": ["The shock of March 2020", "The pandemic hit every market at once, within weeks."],
  "2017": ["The crash of 2018", "The first big craze ended, and most small coins never came back."],
};

const DAY_MS = 86_400_000;

function CrashCard({ crash, totalUsd }: { crash: Crash; totalUsd: number }) {
  const tr = useTr();
  const left = leftOf(crash.coins);
  const [title, text] = STORIES[crash.id];
  const guessed = guessedShare(crash.coins);
  const change = (left / totalUsd - 1) * 100;
  const months = crash.backOn
    ? Math.round((Date.parse(crash.backOn) - Date.parse(crash.from)) / (DAY_MS * 30.44))
    : null;
  const id = `crash-${crash.id}`;
  return (
    <section aria-labelledby={id} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <div>
        <h2 id={id} className="text-xl font-medium">
          {tr(title)}
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr(text)} {tr("{0} to {1}.", tr.day(crash.from), tr.day(crash.to))}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-[0.9375rem] text-mute">{tr("You would have left")}</dt>
          <dd className="break-words text-2xl font-semibold tabular-nums">{tr.usd(left)}</dd>
          <dd>
            <Change percent={change} />
          </dd>
        </div>
        {change < 0 && left > 0 && (
          <div>
            <dt className="text-[0.9375rem] text-mute">{tr("To get back, it has to rise")}</dt>
            <dd className="text-xl font-medium tabular-nums">
              {formatPercent(wayBack(totalUsd, left)).replace("+", "")}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-[0.9375rem] text-mute">{tr("Bitcoin took to get back")}</dt>
          <dd className="text-xl font-medium">
            {months === null ? tr("Not back yet") : tr("{0} months", months)}
          </dd>
        </div>
      </dl>
      {guessed >= 1 && (
        <p className="text-[0.9375rem] text-soft">
          {tr(
            "{0} of what you have had no price yet back then. It is counted as if it fell like Ethereum, though newer and smaller coins often fall further.",
            `${Math.round(guessed)}%`
          )}
        </p>
      )}
      <details>
        <summary className={`${linkClass} cursor-pointer py-1`}>{tr("Coin by coin")}</summary>
        <ul className="mt-2 divide-y divide-line">
          {crash.coins.map(({ coin, valueUsd, change, isGuess }) => (
            <li key={coin.contract} className="flex items-center gap-3 py-2.5">
              <TokenMark contract={coin.contract} coinId={coin.id} className="h-8 w-8" />
              <span className="min-w-0 flex-1">
                <span className="block break-words">{coin.name}</span>
                {isGuess && (
                  <span className="block text-sm text-mute">{tr("Counted like Ethereum")}</span>
                )}
              </span>
              <span className="text-right">
                <span className="block tabular-nums">{tr.usd(valueUsd * (1 + change / 100))}</span>
                <span className="block text-sm">
                  <Change percent={change} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

/** What past crashes would do to what someone has now. */
export function CrashView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: CrashAnswer }>("/api/crashes");
  const answer = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What if a crash came?")}
        subtitle={tr("What the crashes of the past would do to the coins you have now.")}
      />
      {error && !answer ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !answer ? (
        <Skeleton className="h-96" />
      ) : answer.crashes.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("There are no coins with a price in your portfolio yet. Add some first.")}
        </p>
      ) : (
        <>
          <p className="text-lg">{tr("You have {0} now.", tr.usd(answer.totalUsd))}</p>
          {answer.crashes.map((crash) => (
            <CrashCard key={crash.id} crash={crash} totalUsd={answer.totalUsd} />
          ))}
        </>
      )}
      <Panel title={tr("How this is worked out")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Each coin gets the change its own price had between Bitcoin's highest and lowest day of that crash."
            )}
          </li>
          <li>
            {tr("This looks at all your portfolios together. Coins without a price are left out.")}
          </li>
          <li>
            {tr(
              "No crash is like the last one. This shows what has happened before, not what will happen. Only put in what you can afford to lose."
            )}
          </li>
        </ul>
        <Link href={CHECKUP} className={`${linkClass} mt-3 inline-block`}>
          {tr("Portfolio checkup")}
        </Link>
      </Panel>
    </div>
  );
}
