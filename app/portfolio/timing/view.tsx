"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import {
  averagePlace,
  placeOf,
  type Third,
  thirdOf,
  type TimedBuy,
  type TimingAnswer,
} from "@/lib/buy-timing";
import { errorMessage, useApi } from "@/lib/client-api";

const FIRST = 20;

const WORDS: Record<Third, [text: string, tone: string]> = {
  low: ["Near the lowest", "text-gain"],
  middle: ["In the middle", "text-soft"],
  high: ["Near the highest", "text-warn"],
};
const THIRDS: Third[] = ["low", "middle", "high"];

/** From the lowest price of the year to the highest, with a dot where it was. */
function Scale({ place }: { place: number }) {
  return (
    <div aria-hidden className="relative h-2 rounded-full bg-line">
      <span
        className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ground bg-accent"
        style={{ left: `calc(0.5rem + (100% - 1rem) * ${place / 100})` }}
      />
    </div>
  );
}

function BuyRow({ buy }: { buy: TimedBuy }) {
  const tr = useTr();
  const place = placeOf(buy);
  const [words, tone] = WORDS[thirdOf(place)];
  const thisYear = buy.day.slice(0, 4) === new Date().toISOString().slice(0, 4);
  return (
    <li className="space-y-3 py-4">
      <div className="flex items-start gap-3">
        <TokenMark contract={buy.coin.contract} coinId={buy.coin.id} className="h-9 w-9" />
        <div className="min-w-0 flex-1">
          <Link
            href={`/portfolio/${encodeURIComponent(buy.coin.contract)}`}
            className="break-words font-medium hover:underline"
          >
            {buy.coin.name}
          </Link>
          <p className="text-[0.9375rem] text-mute">
            {tr("{0} for {1}", tr.day(buy.day), tr.usd(buy.paidUsd))}
          </p>
        </div>
        <div className="text-right">
          <p className={tone}>{tr(words)}</p>
          <p className="text-[0.9375rem] tabular-nums text-mute">
            {tr("{0} each", tr.usd(buy.price))}
          </p>
        </div>
      </div>
      <Scale place={place} />
      <p className="flex justify-between gap-4 text-sm tabular-nums text-mute">
        <span>{tr("Lowest {0}", tr.usd(buy.low))}</span>
        <span className="text-right">
          {thisYear
            ? tr("Highest this year so far {0}", tr.usd(buy.high))
            : tr("Highest in {0}: {1}", buy.day.slice(0, 4), tr.usd(buy.high))}
        </span>
      </p>
    </li>
  );
}

function Answer({ answer }: { answer: TimingAnswer }) {
  const tr = useTr();
  const [isAll, setAll] = useState(false);
  const average = averagePlace(answer.buys);
  if (average === null) {
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {answer.leftOut > 0
          ? tr("There are no past prices for the coins you bought, so nothing can be said yet.")
          : tr(
              "There is nothing to compare yet. Write down what you bought, other than stablecoins."
            )}
      </p>
    );
  }
  const third = thirdOf(average);
  const counts = THIRDS.map((t) => answer.buys.filter((b) => thirdOf(placeOf(b)) === t).length);
  const shown = isAll ? answer.buys : answer.buys.slice(0, FIRST);
  return (
    <>
      <section aria-label={tr("In short")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
        <div>
          <h2 className="text-2xl font-semibold">
            {third === "low"
              ? tr("You mostly bought when prices were low")
              : third === "high"
                ? tr("You mostly bought when prices were high")
                : tr("You bought at about the middle")}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {tr(
              "On a scale from 0, the lowest price of the year, to 100, the highest, you are at {0}. Larger purchases count for more.",
              Math.round(average)
            )}
          </p>
        </div>
        <Scale place={average} />
        <dl className="grid grid-cols-3 gap-4">
          {THIRDS.map((t, i) => (
            <div key={t}>
              <dt className="text-[0.9375rem] text-mute">{tr(WORDS[t][0])}</dt>
              <dd className="text-xl font-medium tabular-nums">{counts[i]}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Panel title={tr("Your purchases")}>
        <ul className="divide-y divide-line">
          {shown.map((buy) => (
            <BuyRow key={buy.id} buy={buy} />
          ))}
        </ul>
        {shown.length < answer.buys.length && (
          <button onClick={() => setAll(true)} className={`${secondaryButton} mt-3`}>
            {tr("Show all {0}", answer.buys.length)}
          </button>
        )}
        {answer.leftOut > 0 && (
          <p className="mt-3 text-[0.9375rem] text-mute">
            {tr("Left out, as their past prices aren't known: {0}", answer.leftOut)}
          </p>
        )}
      </Panel>
    </>
  );
}

/** Each purchase next to the lowest and highest price of its year. */
export function TimingView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: TimingAnswer }>("/api/timing");
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Did I buy at a good time?")}
        subtitle={tr("Each purchase next to the lowest and highest price of that year.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : (
        <Answer answer={data.data} />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Nobody can know the lowest day beforehand. Buying a small amount regularly takes the guessing out of it."
            )}{" "}
            <Link href="/market/buying-regularly" className={linkClass}>
              {tr("Buying regularly")}
            </Link>
          </li>
          <li>
            {tr(
              "The lowest and highest go by one price a day. Rewards, gifts and stablecoins aren't in this."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
