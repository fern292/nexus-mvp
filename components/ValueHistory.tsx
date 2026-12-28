"use client";

import { useState } from "react";
import { ValueChart, type Point } from "@/components/charts";
import { useTr } from "@/components/Language";
import { RangePicker } from "@/components/RangePicker";
import { Notice } from "@/components/ui";
import { useApi } from "@/lib/client-api";
import type { Range } from "@/lib/history";

export interface History {
  range: Range;
  ranges: Range[];
  recordedSince: string | null;
  points: Point[];
}

/** The line itself, or why there is none yet. */
export function HistoryChart({
  history,
  error,
  compact = false,
}: {
  history?: History;
  error: Error | null;
  compact?: boolean;
}) {
  const tr = useTr();
  if (error && !history) {
    return (
      <div className="p-3">
        <Notice tone="error">{tr.any(error.message)}</Notice>
      </div>
    );
  }
  if (!history) {
    return (
      <div className={`${compact ? "h-28" : "mx-2 h-60"} animate-pulse rounded-xl bg-raised`} />
    );
  }
  if (history.points.length < 2) {
    return (
      <p className={`px-5 text-mute sm:px-6 ${compact ? "pb-6" : "py-16 text-center"}`}>
        {tr(
          "No history yet. Folioheron records your value about once an hour while you use it, and the chart starts with the second point."
        )}
      </p>
    );
  }
  return (
    <>
      <ValueChart points={history.points} range={history.range} compact={compact} />
      {!compact && history.recordedSince && (
        <p className="px-2 pt-2 text-sm text-mute">
          {tr(
            "Recorded since {0}. Longer views appear as the history grows.",
            new Date(history.recordedSince).toLocaleDateString(tr.locale, {
              month: "long",
              day: "numeric",
            })
          )}
        </p>
      )}
    </>
  );
}

/** What one wallet was worth over time. */
export function WalletHistory({ id }: { id: string }) {
  const [asked, setAsked] = useState<Range>("1M");
  const { data, error } = useApi<History>(`/api/wallets/${id}/value?range=${asked}`);
  return (
    <>
      {data && data.ranges.length > 1 && (
        <div className="mb-3 flex justify-end">
          <RangePicker ranges={data.ranges} chosen={data.range} onChoose={setAsked} />
        </div>
      )}
      <HistoryChart history={data} error={error} />
    </>
  );
}
