"use client";

import { useTr } from "@/components/Language";
import { useSyncExternalStore } from "react";
import { cardClass } from "@/components/ui";
import { readTextSize, TEXT_SIZE_COOKIE, TEXT_SIZES, type TextSize } from "@/lib/text-size";

const YEAR_SECONDS = 365 * 24 * 60 * 60;
const LOOKS: Record<TextSize, { label: string; sample: string }> = {
  normal: { label: "Normal", sample: "text-base" },
  large: { label: "Large", sample: "text-xl" },
  largest: { label: "Largest", sample: "text-2xl" },
};

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const current = () => readTextSize(document.documentElement.dataset.text);

function choose(size: TextSize) {
  document.documentElement.dataset.text = size;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${TEXT_SIZE_COOKIE}=${size}; path=/; max-age=${YEAR_SECONDS}; samesite=lax${secure}`;
  listeners.forEach((listener) => listener());
}

/** Makes everything in Nexus larger, on this device. */
export function TextSize() {
  const tr = useTr();
  const chosen = useSyncExternalStore(subscribe, current, () => "normal" as const);
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <fieldset>
        <legend className="text-lg font-semibold">{tr("Text size")}</legend>
        <p className="text-[0.9375rem] text-mute">{tr("For all of Nexus, on this device.")}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {TEXT_SIZES.map((size) => (
            <label
              key={size}
              className="flex cursor-pointer flex-col items-center justify-end rounded-xl border border-edge px-2 py-3 text-[0.9375rem] text-soft hover:bg-raised has-[:checked]:border-accent has-[:checked]:bg-raised has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name="text-size"
                checked={size === chosen}
                onChange={() => choose(size)}
                className="sr-only"
              />
              <span aria-hidden className={`font-semibold ${LOOKS[size].sample}`}>
                {tr("Aa")}
              </span>
              {tr(LOOKS[size].label)}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
