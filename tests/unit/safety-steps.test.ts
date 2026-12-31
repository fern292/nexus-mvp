import { expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";
import { PARTS, readDone, STEPS } from "@/lib/safety-steps";

it("has a different id for each step, and steps in each part", () => {
  expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
  expect(new Set(STEPS.map((s) => s.part))).toEqual(new Set(Object.keys(PARTS)));
});

it("only remembers steps that exist", () => {
  expect([...readDone("email,gone,,device,email")]).toEqual(["email", "device"]);
  expect(readDone(null).size).toBe(0);
});

it("has every step in every language", () => {
  const texts = STEPS.flatMap((s) => [s.text, s.how, ...(s.link ? [s.link.label] : [])]);
  for (const words of [es, pt, fr] as Array<Record<string, string>>) {
    const missing = [...texts, ...Object.values(PARTS)].filter((text) => !words[text]);
    expect(missing).toEqual([]);
  }
});
