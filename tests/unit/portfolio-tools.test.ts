import { expect, it } from "vitest";
import { PORTFOLIO_TOOLS } from "@/lib/portfolio-tools";
import { TOOL_GROUPS } from "@/lib/tools";

it("has each page about someone's own coins in exactly one group", () => {
  const shown = PORTFOLIO_TOOLS.flatMap(({ tools }) => tools.map(({ href }) => href));
  expect(new Set(shown).size).toBe(shown.length);
  const own = TOOL_GROUPS.find(({ isOwn }) => isOwn)!.tools.map(({ href }) => href);
  // These two belong to the pages for alerts and wallets.
  const elsewhere = own.filter((href) => !href.startsWith("/portfolio"));
  expect(elsewhere).toHaveLength(2);
  expect([...shown, ...elsewhere].sort()).toEqual([...own].sort());
});
