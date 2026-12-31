import { expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";
import { judge, SIGNS } from "@/lib/scam-signs";

it("needs one sure sign, or two of the others", () => {
  expect(judge(new Set())).toBe("none");
  expect(judge(new Set(["hurry"]))).toBe("careful");
  expect(judge(new Set(["hurry", "stranger"]))).toBe("likely");
  expect(judge(new Set(["hurry", "phrase"]))).toBe("stop");
  expect(judge(new Set(["something-else"]))).toBe("none");
});

it("has each sign once", () => {
  expect(new Set(SIGNS.map((s) => s.id)).size).toBe(SIGNS.length);
});

it.each(Object.entries({ es, pt, fr }))("says every sign in %s", (_, words) => {
  const missing = SIGNS.flatMap((s) => [s.text, s.why]).filter((text) => !(text in words));
  expect(missing).toEqual([]);
});
