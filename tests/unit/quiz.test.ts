import { expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { LESSONS } from "@/lib/lessons";
import { pt } from "@/lib/pt";
import { praise, QUESTIONS } from "@/lib/quiz";

it("has ten questions of its own, with the right answer in every place", () => {
  expect(QUESTIONS).toHaveLength(10);
  const asked = LESSONS.map((l) => l.question);
  for (const { question, answers, right } of QUESTIONS) {
    expect(asked).not.toContain(question);
    expect(new Set(answers).size).toBe(3);
    expect(answers[right]).toBeTruthy();
  }
  expect(new Set(QUESTIONS.map((q) => q.right)).size).toBe(3);
});

it("has everything in every language", () => {
  const texts = [
    ...QUESTIONS.flatMap(({ question, answers, why }) => [question, ...answers, why]),
    ...QUESTIONS.map((_, i) => praise(i)),
    praise(10),
  ];
  for (const words of [es, pt, fr] as Array<Record<string, string>>) {
    // "50%" needs no words.
    expect(texts.filter((text) => /[a-z]/.test(text) && !words[text])).toEqual([]);
  }
});
