/**
 * A number as people type it: 1,234.50 or 1.234,50, with a currency sign or not. NaN when it isn't
 * one. A single comma before three digits is taken for thousands, as in 1,234.
 */
export function readNumber(value: unknown): number {
  let text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  text = text.replace(/^\s*\p{Sc}\s*|\s*\p{Sc}\s*$/gu, "").trim();
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(text)) text = text.replace(/,/g, "");
  else if (/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(text) || /^[1-9]\d{0,2}(\.\d{3}){2,}$/.test(text)) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (/^\d*,\d+$/.test(text)) text = text.replace(",", ".");
  return /^(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}
