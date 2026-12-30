"use client";

import { useTr } from "@/components/Language";
import { secondaryButton } from "@/components/ui";
import type { TaxMethod } from "@/lib/tax-report";

/** The countries whose rules Folioheron knows, by the way their cost is counted. */
const COUNTRIES: Array<[method: TaxMethod, name: string]> = [
  ["first", "United States"],
  ["uk", "United Kingdom"],
  ["average", "Canada"],
  ["germany", "Germany"],
  ["australia", "Australia"],
  ["spain", "Spain"],
  ["france", "France"],
  ["portugal", "Portugal"],
  ["brazil", "Brazil"],
];

/** Whose taxes a page is about. */
export function CountryChoice({
  method,
  onChoose,
}: {
  method: TaxMethod;
  onChoose: (method: TaxMethod) => void;
}) {
  const tr = useTr();
  return (
    <div role="group" aria-label={tr("Whose taxes")} className="flex flex-wrap gap-2">
      {COUNTRIES.map(([key, name]) => (
        <button
          key={key}
          onClick={() => onChoose(key)}
          aria-pressed={key === method}
          className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
        >
          {tr(name)}
        </button>
      ))}
    </div>
  );
}
