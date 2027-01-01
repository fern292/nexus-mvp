import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { makeTr } from "@/lib/language";
import { pt } from "@/lib/pt";
import { findTools, TOOL_GROUPS } from "@/lib/tools";

const tools = TOOL_GROUPS.flatMap((g) => g.tools);
const names = (query: string, code: "en" | "es" | "fr" = "en") =>
  findTools(query, makeTr(code, { en: null, es, fr }[code])).flatMap((g) =>
    g.tools.map((t) => t.name)
  );

describe("the list of tools", () => {
  it("has every page of the market and the portfolio", () => {
    const pages = ["market", "portfolio"].flatMap((folder) =>
      readdirSync(`app/${folder}`, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith("["))
        .map((entry) => `/${folder}/${entry.name}`)
    );
    expect(pages.filter((page) => !tools.some((t) => t.href === page))).toEqual([]);
  });

  it("leads somewhere, and to each page once", () => {
    expect(new Set(tools.map((t) => t.href)).size).toBe(tools.length);
    expect(tools.filter((t) => !existsSync(`app${t.href}/page.tsx`))).toEqual([]);
  });

  it.each(Object.entries({ es, pt, fr }))("is all there in %s", (_, words) => {
    const texts = TOOL_GROUPS.flatMap((g) => [
      g.title,
      ...g.tools.flatMap((t) => [t.name, t.about]),
    ]);
    // An NFT is one everywhere.
    expect(texts.filter((text) => !(text in words) && text !== "NFTs")).toEqual([]);
  });
});

describe("looking for one", () => {
  it("finds words in what a tool does, in any order", () => {
    expect(names("gas")).toEqual(["What does it cost to send right now?"]);
    expect(names("  HALVING bitcoin ")).toEqual(["When is the next Bitcoin halving?"]);
    expect(names("zebra")).toEqual([]);
    expect(names("")).toHaveLength(tools.length);
  });

  it("does without accents, and knows English next to another language", () => {
    expect(names("equivocada direccion", "es")).toEqual(["Check an address before you send"]);
    expect(names("scam", "es")).toEqual([
      "Is this a crypto scam?",
      "Someone I met online wants me to invest",
      "Someone in my family is being scammed",
      "I was scammed, what now?",
      "Check an address before you send",
    ]);
    expect(names("impots", "fr")).toContain("Tax report");
  });
});
