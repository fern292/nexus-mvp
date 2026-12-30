import { expect, it } from "vitest";
import { HELP_WORDS } from "@/lib/help-words";
import type { Language } from "@/lib/language";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";
import { LABEL_WORDS, WORD_IDS } from "@/lib/word-list";
import { GUIDE_ABOUT, wordsIn } from "@/lib/crypto-words";

const ids = [...HELP_WORDS.flatMap(({ id }) => id ?? []), ...WORD_IDS] as string[];

it("explains each word once", () => {
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of Object.keys(GUIDE_ABOUT)) expect(ids).toContain(id);
});

it.each<[Language, Record<string, string>]>([
  ["es", es],
  ["pt", pt],
  ["fr", fr],
])("has every word in full, in %s, and calls it what the pages call it", (language, texts) => {
  for (const id of WORD_IDS) {
    const [word, means] = wordsIn(language)[id];
    expect(word, id).toBeTruthy();
    expect(means, id).not.toBe(wordsIn("en")[id][1]);
    expect(means, id).toMatch(/\.$/);
  }
  for (const [label, id] of Object.entries(LABEL_WORDS)) {
    expect(wordsIn("en")[id][0]).toBe(label);
    expect(wordsIn(language)[id][0]).toBe(texts[label]);
  }
});
