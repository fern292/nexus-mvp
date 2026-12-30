"use client";

import { useTr } from "@/components/Language";
import { LABEL_WORDS, WORD_LIST } from "@/lib/word-list";

/** The name of a number. If it is a word not everyone knows, it leads to what it means. */
export function WordLabel({ label }: { label: string }) {
  const tr = useTr();
  const word = LABEL_WORDS[label];
  if (!word) return tr(label);
  return (
    // Not a Link: only a page that loads anew marks the word it was asked for.
    <a
      href={`${WORD_LIST}#${word}`}
      className="rounded underline decoration-dotted underline-offset-4 hover:text-ink"
    >
      {tr(label)}
    </a>
  );
}
