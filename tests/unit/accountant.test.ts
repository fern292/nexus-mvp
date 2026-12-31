import { expect, it } from "vitest";
import { nameGaps, writeReadme } from "@/lib/accountant";
import type { Gap } from "@/lib/gaps";
import { makeTr } from "@/lib/language";
import { wordsOf } from "@/lib/words";

const coin = { contract: "x", id: null, symbol: "BAD", name: '<img src=x onerror="alert(1)">' };
const gap = (kind: Gap["kind"], amount = 7): Gap => ({ kind, coin, amount, usd: 100 });
const folder = {
  tr: makeTr("en", null),
  method: "first" as const,
  gaps: [] as Gap[],
  taxFile: "2-taxes.xlsx",
  tradesFile: "3-trades.xlsx",
  today: "2026-12-31",
  report: { years: [2026], year: 2026, lots: [], rewards: [], currency: "USD", bank: null },
};

it("never lets a coin's name become part of the page", () => {
  const page = writeReadme({ ...folder, gaps: [gap("sold")] });
  expect(page).not.toContain("<img");
  expect(page).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;: 7 BAD more was sold");
});

it("says what is missing, but not how much someone has or what can be right", () => {
  const said = nameGaps([gap("cost", 1234), gap("missing"), gap("free")], folder.tr);
  expect(said).toHaveLength(2);
  expect(said.join()).not.toContain("1,234");
  expect(writeReadme(folder)).toContain("Folioheron found nothing missing");
});

it("is in the language of whoever downloads it, and in the money of the report", () => {
  const page = writeReadme({
    ...folder,
    tr: makeTr("es", wordsOf("es")),
    method: "spain",
    report: { ...folder.report, currency: "EUR", bank: "European Central Bank" },
  });
  expect(page).toContain('<html lang="es">');
  expect(page).toContain("Registros de criptomonedas del año fiscal 2026");
  expect(page).toContain("€0.00");
});
