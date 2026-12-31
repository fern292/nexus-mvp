"use client";

import { useTr } from "@/components/Language";
import { secondaryButton } from "@/components/ui";
import type { TaxMethod } from "@/lib/tax-report";

const METHODS: Array<{ value: TaxMethod; label: string }> = [
  { value: "first", label: "First bought, first sold" },
  { value: "average", label: "Average cost" },
  { value: "uk", label: "UK rules" },
  { value: "germany", label: "German rules" },
  { value: "australia", label: "Australian rules" },
  { value: "spain", label: "Spanish rules" },
  { value: "france", label: "French rules" },
  { value: "portugal", label: "Portuguese rules" },
  { value: "brazil", label: "Brazilian rules" },
];

/** Whose tax rules to go by. */
export function MethodChoice({
  method,
  onChoose,
}: {
  method: TaxMethod;
  onChoose: (method: TaxMethod) => void;
}) {
  const tr = useTr();
  return (
    <div role="group" aria-label={tr("How the cost counts")} className="flex flex-wrap gap-2">
      {METHODS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChoose(value)}
          aria-pressed={value === method}
          className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
        >
          {tr(label)}
        </button>
      ))}
    </div>
  );
}
