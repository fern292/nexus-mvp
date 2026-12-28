"use client";

import { useId } from "react";
import { inputClass } from "@/components/ui";

const EXCHANGES = ["Coinbase", "Binance", "Kraken"];

/** The wallet or exchange that coins were bought or sold in, with the ones they likely mean. */
export function PlaceField({
  label = "In which wallet or exchange?",
  usual,
  known = [],
  value,
  onChange,
}: {
  label?: string;
  /** What it counts as when nothing is written. */
  usual?: string;
  /** Places this person has coins in. */
  known?: string[];
  value: string;
  onChange: (place: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-soft">
        {label}
        <span className="font-normal text-mute"> (optional)</span>
      </label>
      <input
        id={id}
        list={`${id}-places`}
        placeholder={usual ?? "Like Coinbase or Ledger"}
        maxLength={60}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
      <datalist id={`${id}-places`}>
        {[...new Set([...known, ...EXCHANGES])].map((place) => (
          <option key={place} value={place} />
        ))}
      </datalist>
      <p className="mt-2 text-sm text-mute">
        {usual
          ? `Without one it counts as ${usual}.`
          : "US taxes are worked out for each one on its own."}
      </p>
    </div>
  );
}
