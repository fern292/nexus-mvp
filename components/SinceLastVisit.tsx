"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, linkClass, quietButton } from "@/components/ui";
import { useApi } from "@/lib/client-api";
import type { SinceVisit } from "@/lib/since-visit";
import { useLastVisit, useNoteVisit } from "@/lib/use-last-visit";

/** Notes when someone is here, on whichever page they are. */
export function VisitClock() {
  const { data: session } = useSession();
  useNoteVisit(session?.user.id);
  return null;
}

function News({ since, onHide }: { since: number; onHide: () => void }) {
  const tr = useTr();
  const { data } = useApi<{ data: SinceVisit }>(
    `/api/since?at=${encodeURIComponent(new Date(since).toISOString())}`
  );
  // It is an extra, so nothing is said while it loads or when it can't.
  if (!data) return null;
  const { value, movers, arrivals, notices } = data.data;
  if (!value && arrivals.count === 0 && notices.count === 0) return null;
  const heading = "text-[0.9375rem] font-medium text-mute";
  return (
    <section aria-labelledby="since-visit" className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h2 id="since-visit" className="text-lg font-semibold">
            {tr("Since your last visit")}
          </h2>
          <p className="text-[0.9375rem] text-mute">
            {tr("You were last here {0}.", tr.ago(new Date(since).toISOString()))}
          </p>
        </div>
        <button onClick={onHide} className={quietButton}>
          {tr("Hide this")}
        </button>
      </div>
      <div className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-3">
        {value && (
          <div className="min-w-0">
            <h3 className={heading}>{tr("What moved")}</h3>
            <p className="text-xl font-medium">
              <Change percent={value.percent} text={tr.gain(value.changeUsd)} />{" "}
              <span className="text-[0.9375rem]">
                <Change percent={value.percent} />
              </span>
            </p>
            {movers.length === 0 ? (
              <p className="text-[0.9375rem] text-mute">{tr("No coin moved much.")}</p>
            ) : (
              <ul className="mt-1 space-y-1 text-[0.9375rem]">
                {movers.map((m) => (
                  <li key={m.contract} className="flex items-center gap-2">
                    <TokenMark contract={m.contract} className="h-5 w-5" />
                    <span className="min-w-0 truncate">{m.name}</span>
                    <Change percent={m.percent} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="min-w-0">
          <h3 className={heading}>{tr("What arrived")}</h3>
          {arrivals.count === 0 ? (
            <p className="text-[0.9375rem]">{tr("No coins arrived.")}</p>
          ) : (
            <ul className="mt-1 space-y-1 text-[0.9375rem]">
              {arrivals.newest.map((a) => (
                <li key={a.id} className="flex items-center gap-2">
                  <TokenMark contract={a.contract} className="h-5 w-5" />
                  <span className="min-w-0 truncate tabular-nums">
                    +{tr.balance(a.amount, a.decimals)} {a.symbol || a.name}
                  </span>
                  <span className="shrink-0 text-mute">{tr.usd(a.valueUsd)}</span>
                </li>
              ))}
              {arrivals.count > arrivals.newest.length && (
                <li className="text-mute">
                  {tr("And {0} more.", arrivals.count - arrivals.newest.length)}
                </li>
              )}
            </ul>
          )}
        </div>
        <div className="min-w-0">
          <h3 className={heading}>{tr("Your alerts")}</h3>
          {notices.count === 0 ? (
            <p className="text-[0.9375rem]">{tr("None went off.")}</p>
          ) : (
            <>
              <ul className="mt-1 space-y-1 text-[0.9375rem]">
                {notices.newest.map((n) => (
                  <li key={n.id} className="break-words">
                    {tr.notice(n.title)}
                  </li>
                ))}
              </ul>
              <Link href="/alerts" className={`${linkClass} inline-block py-1 text-[0.9375rem]`}>
                {notices.count > notices.newest.length
                  ? tr("See all {0}", notices.count)
                  : tr("See alerts")}
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/** What moved, arrived and went off while someone was away. Nothing on a first visit. */
export function SinceLastVisit() {
  const { data: session } = useSession();
  const { since, putAway } = useLastVisit(session?.user.id);
  return since === null ? null : <News key={since} since={since} onHide={putAway} />;
}
