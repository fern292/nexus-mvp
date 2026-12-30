"use client";

import { useTr } from "@/components/Language";
import { useId } from "react";
import { inputClass } from "@/components/ui";

const EXCHANGES = ["Coinbase", "Binance", "Kraken", "Crypto.com", "Gemini", "OKX", "Bybit"];

/** The wallet or exchange that coins were bought or sold in, with the ones they likely mean. */
export function PlaceField({
  label,
  usual,
  hint,
  known = [],
  value,
  onChange,
}: {
  label?: string;
  /** What it counts as when nothing is written. */
  usual?: string;
  /** What to say below it, in place of what it is for. */
  hint?: string;
  /** Places this person has coins in. */
  known?: string[];
  value: string;
  onChange: (place: string) => void;
}) {
  const tr = useTr();
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-soft">
        {label ?? tr("In which wallet or exchange?")}
        <span className="font-normal text-mute"> {tr("(optional)")}</span>
      </label>
      <input
        id={id}
        list={`${id}-places`}
        placeholder={usual ?? tr("Like Coinbase or Ledger")}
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
        {hint
          ? hint
          : usual
            ? tr("Without one it counts as {0}.", usual)
            : tr("US taxes are worked out for each one on its own.")}
      </p>
    </div>
  );
}
