"use client";

import { useTr } from "@/components/Language";
import { cardClass } from "@/components/ui";
import { CURRENCIES, CURRENCY_COOKIE, DOLLARS } from "@/lib/currency";

const YEAR_SECONDS = 365 * 24 * 60 * 60;

export function CurrencySelect({
  value,
  onChoose,
  label,
  className = "",
}: {
  value: string;
  onChoose: (code: string) => void;
  /** When nothing next to it says what it is for. */
  label?: string;
  className?: string;
}) {
  const tr = useTr();
  const names = new Intl.DisplayNames(tr.locale, { type: "currency" });
  const nameOf = (code: string) => {
    const name = names.of(code) ?? code;
    return `${name.charAt(0).toLocaleUpperCase(tr.locale)}${name.slice(1)} (${code})`;
  };
  const [first, ...rest] = CURRENCIES;
  const sorted = rest.map((code) => ({ code, name: nameOf(code) }));
  sorted.sort((a, b) => a.name.localeCompare(b.name, tr.locale));
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChoose(e.target.value)}
      className={`rounded-xl border border-edge bg-ground px-3 py-2.5 text-base text-ink ${className}`}
    >
      <option value={first}>{nameOf(first)}</option>
      {sorted.map(({ code, name }) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}

/** What amounts are shown in, on this device. */
export function CurrencyChoice({ asked }: { asked: string }) {
  const tr = useTr();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <label className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <span>
          <span className="block text-lg font-semibold">{tr("Currency")}</span>
          <span className="block text-[0.9375rem] text-mute">
            {tr("For all of Folioheron, on this device.")}
          </span>
        </span>
        <CurrencySelect
          value={asked}
          onChoose={(code) => {
            const secure = window.location.protocol === "https:" ? "; secure" : "";
            document.cookie = `${CURRENCY_COOKIE}=${code}; path=/; max-age=${YEAR_SECONDS}; samesite=lax${secure}`;
            // The rate comes with the page.
            window.location.reload();
          }}
          className="w-full sm:w-auto sm:max-w-64"
        />
      </label>
      <p className="mt-3 text-[0.9375rem] text-soft">
        {asked !== DOLLARS.code && tr.currency.code === DOLLARS.code
          ? tr("There is no exchange rate just now, so amounts are in US dollars for the moment.")
          : tr(
              "Amounts are turned into it at today's rate, also what you paid in the past. The tax report can use the rate of each day. What you paid, and the price of a new alert, can be typed in that currency as well. Other notifications and downloads stay in US dollars."
            )}
      </p>
    </section>
  );
}
