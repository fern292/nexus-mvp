"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cardClass } from "@/components/ui";

const YEAR_SECONDS = 365 * 24 * 60 * 60;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function keep(attribute: string, cookie: string, value: string) {
  document.documentElement.dataset[attribute] = value;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${cookie}=${value}; path=/; max-age=${YEAR_SECONDS}; samesite=lax${secure}`;
  listeners.forEach((listener) => listener());
}

/** Something about how Folioheron looks that is kept on this device: an attribute now, a cookie later. */
export function DeviceChoice<T extends string>({
  title,
  hint,
  attribute,
  cookie,
  read,
  options,
  onChoose,
}: {
  title: string;
  hint: string;
  /** On the page as a whole, as in data-text. The style sheet does the rest. */
  attribute: string;
  cookie: string;
  read: (value: string | undefined) => T;
  options: Array<{ value: T; label: string; sample: ReactNode }>;
  onChoose?: (value: T) => void;
}) {
  const chosen = useSyncExternalStore(
    subscribe,
    () => read(document.documentElement.dataset[attribute]),
    () => read(undefined)
  );
  const choose = (value: T) => {
    onChoose?.(value);
    keep(attribute, cookie, value);
  };
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <fieldset>
        <legend className="text-lg font-semibold">{title}</legend>
        <p className="text-[0.9375rem] text-mute">{hint}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {options.map(({ value, label, sample }) => (
            <label
              key={value}
              className="flex cursor-pointer flex-col items-center justify-end gap-1 rounded-xl border border-edge px-2 py-3 text-center text-[0.9375rem] text-soft hover:bg-raised has-[:checked]:border-accent has-[:checked]:bg-raised has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name={cookie}
                checked={value === chosen}
                onChange={() => choose(value)}
                className="sr-only"
              />
              <span aria-hidden>{sample}</span>
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
