import { createElement, Fragment, type ReactNode } from "react";
import type { Currency } from "@/lib/currency";
import { type Language, makeTr, type Tr, type Words } from "@/lib/language";

/** Something to fill in, or for <0>...</0> what to put around the text in between. */
type Part = ReactNode | ((inside: ReactNode) => ReactNode);
export type RichTr = Tr & {
  /** For a text with links or bold words in it. */
  rich: (text: string, ...parts: Part[]) => ReactNode;
};

function build(text: string, parts: Part[]): ReactNode {
  const pieces: ReactNode[] = [];
  let rest = text;
  for (let hit; (hit = /\{(\d)\}|<(\d)>([\s\S]*?)<\/\2>/.exec(rest));) {
    pieces.push(rest.slice(0, hit.index));
    const part = parts[Number(hit[1] ?? hit[2])];
    if (typeof part === "function") pieces.push(part(build(hit[3] ?? "", parts)));
    else pieces.push(part);
    rest = rest.slice(hit.index + hit[0].length);
  }
  return createElement(Fragment, null, ...pieces, rest);
}

export function makeRichTr(
  language: Language,
  words: Words | null,
  currency?: Currency,
  isHidden?: boolean
): RichTr {
  const plain = makeTr(language, words, currency, isHidden);
  // The holes stay as they are, for the parts.
  const holes = Array.from({ length: 10 }, (_, n) => `{${n}}`);
  return Object.assign(plain, {
    rich: (text: string, ...parts: Part[]) => build(plain(text, ...holes), parts),
  });
}
