import { expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { LESSONS } from "@/lib/lessons";
import { pt } from "@/lib/pt";

it("has a right answer for each question, not always in the same place", () => {
  for (const { answers, right } of LESSONS) {
    expect(new Set(answers).size).toBe(3);
    expect(answers[right]).toBeTruthy();
  }
  expect(new Set(LESSONS.map((l) => l.right)).size).toBe(3);
});

it("has every lesson in every language", () => {
  const texts = LESSONS.flatMap(({ title, text, more, question, answers, why }) => [
    title,
    ...text,
    more.label,
    question,
    ...answers,
    why,
  ]);
  for (const words of [es, pt, fr] as Array<Record<string, string>>) {
    expect(texts.filter((text) => !words[text])).toEqual([]);
  }
});
