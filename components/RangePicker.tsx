"use client";

import { useTr } from "@/components/Language";
import { RANGES, type Range } from "@/lib/history";

const RANGE_NAMES: Record<Range, string> = {
  "1D": "One day",
  "1W": "One week",
  "1M": "One month",
  "1Y": "One year",
};

/** How far back a chart goes. */
export function RangePicker({
  ranges = Object.keys(RANGES) as Range[],
  chosen,
  onChoose,
}: {
  ranges?: Range[];
  chosen: Range;
  onChoose: (range: Range) => void;
}) {
  const tr = useTr();
  return (
    <div role="group" aria-label={tr("Time shown")} className="flex gap-1">
      {(Object.keys(RANGES) as Range[])
        .filter((range) => ranges.includes(range))
        .map((range) => (
          <button
            key={range}
            onClick={() => onChoose(range)}
            aria-pressed={range === chosen}
            // Whoever says what they see to their computer says "1D".
            aria-label={`${range}, ${tr(RANGE_NAMES[range])}`}
            className={`rounded-full px-3.5 py-1.5 text-[0.9375rem] font-medium transition-colors ${
              range === chosen ? "bg-raised text-ink" : "text-mute hover:text-ink"
            }`}
          >
            {range}
          </button>
        ))}
    </div>
  );
}
