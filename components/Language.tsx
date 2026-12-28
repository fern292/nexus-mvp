"use client";

import { createContext, type ReactNode, use, useMemo, useState } from "react";
import { cardClass } from "@/components/ui";
import type { Currency } from "@/lib/currency";
import { HIDDEN_COOKIE } from "@/lib/hidden";
import { isLanguage, type Language, LANGUAGE_COOKIE, LANGUAGES, type Words } from "@/lib/language";
import { tellLanguage } from "@/lib/push-client";
import { makeRichTr, type RichTr } from "@/lib/rich-text";

const YEAR_SECONDS = 365 * 24 * 60 * 60;

const Context = createContext<RichTr | null>(null);
const HiddenContext = createContext<(isHidden: boolean) => void>(() => undefined);

function keepHidden(isHidden: boolean) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${HIDDEN_COOKIE}=${isHidden ? 1 : 0}; path=/; max-age=${YEAR_SECONDS}; samesite=lax${secure}`;
}

export function LanguageProvider({
  language,
  words,
  currency,
  startsHidden,
  children,
}: {
  language: Language;
  /** Null for English, so that nobody loads more than they need. */
  words: Words | null;
  currency: Currency;
  startsHidden: boolean;
  children: ReactNode;
}) {
  const [isHidden, setHidden] = useState(startsHidden);
  const tr = useMemo(
    () => makeRichTr(language, words, currency, isHidden),
    [language, words, currency, isHidden]
  );
  return (
    <HiddenContext value={setHidden}>
      <Context value={tr}>{children}</Context>
    </HiddenContext>
  );
}

export function useTr(): RichTr {
  const tr = use(Context);
  if (!tr) throw new Error("useTr needs a LanguageProvider");
  return tr;
}

/** Whether amounts are covered on this device, and how to change that. */
export function useHidden(): [boolean, (isHidden: boolean) => void] {
  const setHidden = use(HiddenContext);
  return [
    useTr().isHidden,
    (isHidden) => {
      keepHidden(isHidden);
      setHidden(isHidden);
    },
  ];
}

/** The choice of language, on this device. */
export function LanguageChoice() {
  const tr = useTr();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <label className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <span>
          <span className="block text-lg font-semibold">{tr("Language")}</span>
          <span className="block text-[0.9375rem] text-mute">
            {tr("For all of Folioheron, on this device.")}
          </span>
        </span>
        <LanguageSelect className="py-2.5 text-base" />
      </label>
    </section>
  );
}

export function LanguageSelect({ className = "" }: { className?: string }) {
  const tr = useTr();
  return (
    <select
      aria-label={tr("Language")}
      value={tr.language}
      onChange={async (e) => {
        const chosen = e.target.value;
        if (!isLanguage(chosen)) return;
        const secure = window.location.protocol === "https:" ? "; secure" : "";
        document.cookie = `${LANGUAGE_COOKIE}=${chosen}; path=/; max-age=${YEAR_SECONDS}; samesite=lax${secure}`;
        await tellLanguage(chosen);
        // Everything on the page changes, also what the server made.
        window.location.reload();
      }}
      className={`rounded-xl border border-edge bg-ground px-3 text-ink ${className}`}
    >
      {Object.entries(LANGUAGES).map(([code, name]) => (
        <option key={code} value={code} lang={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
