"use client";

import { useId } from "react";
import { askLabel } from "@/components/AskFields";
import { Icon, type IconName } from "@/components/icons";
import { inputClass } from "@/components/ui";

/** One thing to say about an address, already in the reader's language. */
export interface Remark {
  tone: "good" | "careful" | "stop";
  title: string;
  text?: string;
}

const LOOKS: Record<Remark["tone"], { icon: IconName; ink: string }> = {
  good: { icon: "check", ink: "text-gain" },
  careful: { icon: "warning", ink: "text-warn" },
  stop: { icon: "close", ink: "text-loss" },
};

export function Remarks({ remarks }: { remarks: Remark[] }) {
  return (
    <ul className="space-y-4">
      {remarks.map(({ tone, title, text }) => (
        <li key={title} className="flex gap-3">
          <Icon name={LOOKS[tone].icon} className={`mt-0.5 h-6 w-6 shrink-0 ${LOOKS[tone].ink}`} />
          <div className="min-w-0">
            <p
              className={`break-words text-lg font-medium ${tone === "good" ? "" : LOOKS[tone].ink}`}
            >
              {title}
            </p>
            {text && <p className="max-w-prose text-[0.9375rem] text-soft">{text}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Something that was copied from elsewhere, without a keyboard that improves it. */
export function AddressField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (text: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={askLabel}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${inputClass} font-mono`}
      />
    </div>
  );
}
