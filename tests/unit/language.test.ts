import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { LANGUAGES, makeTr, readLanguage, translateSentence, type Words } from "@/lib/language";
import { NAMES } from "@/lib/new-names";
import { pt } from "@/lib/pt";
import { wordsOf } from "@/lib/words";

const OTHERS: Array<[string, Words]> = Object.entries({ es, pt, fr });

describe("readLanguage", () => {
  it("takes what was chosen, then what the browser likes best", () => {
    expect(readLanguage("es", "en-US")).toBe("es");
    expect(readLanguage("en", "es-MX")).toBe("en");
    expect(readLanguage(undefined, "es-MX,es;q=0.9,en;q=0.8")).toBe("es");
    expect(readLanguage(undefined, "it-IT,en;q=0.7,es;q=0.9")).toBe("es");
    expect(readLanguage(undefined, "pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(readLanguage(undefined, "de,es;q=0")).toBe("en");
    expect(readLanguage("constructor", null)).toBe("en");
  });
});

describe("Spanish", () => {
  const tr = makeTr("es", es);
  it("fills in names, days and amounts", () => {
    expect(tr("Added {0} to {1}.", "LINK", "$1 {0}")).toBe("Se agregó LINK a $1 {0}.");
    expect(tr("In no language {0}", 1)).toBe("In no language 1");
    expect(tr.day("2026-03-14")).toBe("14 mar 2026");
    // A Spanish "billón" is a thousand times an American one.
    expect(tr.usdShort(992.8e9).replace(/\s/g, " ")).toBe("$992.8 mil M");
    expect(tr.ago(new Date(Date.now() - 5 * 60_000))).toBe("hace 5 min");
    expect(tr.list(["A", "B", "C"])).toBe("A, B y C");
    expect(makeTr("en", null).list(["A", "B", "C"])).toBe("A, B and C");
  });

  it("knows texts that the server already filled in", () => {
    const say = (text: string) => translateSentence(es, text);
    expect(say("Chainlink is above $10.00")).toBe("Chainlink está por encima de $10.00");
    expect(say("Chainlink is at $10.10. Your alert was set for above $10.00.")).toBe(
      "Chainlink está a $10.10. Tu alerta era para más de $10.00."
    );
    expect(say("4 LINK and 3 more arrived.")).toBe("Llegó: 4 LINK y 3 más.");
    expect(say("Your coins are worth $5.00, $1.00 more than a week ago. Up most: ETH 4.0%.")).toBe(
      "Tus monedas valen $5.00, $1.00 más que hace una semana. Las que más subieron: ETH 4.0%."
    );
    expect(say("Nobody translated this")).toBe("Nobody translated this");
    // A portfolio can have the name of a page.
    expect(say("You already have a portfolio called Home")).toBe(
      "Ya tienes un portafolio llamado Home"
    );
  });
});

it("speaks Portuguese", () => {
  const tr = makeTr("pt", pt);
  expect(tr("Alerts")).toBe("Alertas");
  // The digits are the same as in every other amount.
  expect(tr.usd(1234.5)).toBe("$1,234.50");
  expect(tr.usdShort(992.8e9)).toBe("$992.8\u00a0bi");
  expect(tr.usdShort(-2.3e6)).toBe("-$2.3\u00a0mi");
  expect(tr.usdShort(5)).toBe("$5.00");
  expect(tr.list(["A", "B", "C"])).toBe("A, B e C");
  expect(tr.ago(new Date(Date.now() - 5 * 60_000))).toBe("há 5 min");
  expect(tr.any("Chainlink is above $10.00")).toBe("Chainlink está acima de $10.00");
});

it("speaks French", () => {
  const tr = makeTr("fr", fr);
  expect(tr("Alerts")).toBe("Alertes");
  expect(tr.usdShort(992.8e9)).toBe("$992.8\u00a0Md");
  expect(tr.day("2026-03-14")).toBe("14 mars 2026");
  expect(tr.list(["A", "B", "C"])).toBe("A, B et C");
  expect(tr.ago(new Date(Date.now() - 5 * 60_000))).toBe("il y a 5 min");
  // A hard space, so that a line never starts with a question mark.
  expect(tr("Delete everything?")).toBe("Tout supprimer\u00a0?");
  expect(tr.any("Chainlink is above $10.00")).toBe("Chainlink est au-dessus de $10.00");
});

it("has words for every language there is to choose", () => {
  expect(["en", ...OTHERS.map(([code]) => code)].sort()).toEqual(Object.keys(LANGUAGES).sort());
  for (const [code, words] of OTHERS) expect(wordsOf(code as keyof typeof LANGUAGES)).toBe(words);
});

describe.each(OTHERS)("the words of %s", (_, words) => {
  it("fill in the same things as English", () => {
    const holes = (text: string) => [...new Set(text.match(/\{\d\}|<\/?\d>/g))].sort();
    // Some languages say these without a word of their own.
    const less = /^(The file sells more|worth \{0\} when)/;
    for (const [english, other] of Object.entries(words)) {
      expect(other.trim(), english).not.toBe("");
      if (!less.test(english)) expect(holes(other), english).toEqual(holes(english));
    }
  });

  it("have what the server says too", () => {
    // Spanish leaves out what is the same in English.
    expect(Object.keys(es).filter((english) => !(english in words))).toEqual([]);
  });

  it("have every text on the pages", () => expect(missingFrom(words)).toEqual([]));
  it("have what is said about coins with a new name", () =>
    expect(NAMES.map((n) => n.text).filter((text) => !(text in words))).toEqual([]));
});

/** Texts that are the same in every language. */
const SAME = new Set([
  "Aa",
  "Normal",
  "Neutral",
  "Folioheron",
  "Coinbase:",
  "Binance:",
  "Kraken:",
  "ErrorBoundary caught:",
  "Folioheron",
  "Enjin Coin",
]);
/** Only the owner sees these, in English. */
const OWNER_ONLY = /problems|feedback.view|newsletter|visitors.view/;

function missingFrom(words: Words) {
  const files = ["app", "components"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((name) => name.endsWith(".tsx") && !OWNER_ONLY.test(name))
      .map((name) => join(dir, name))
  );
  const missing: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const check = (text: ts.Node) => {
      if (ts.isConditionalExpression(text)) {
        check(text.whenTrue);
        check(text.whenFalse);
      } else if (ts.isStringLiteralLike(text)) {
        const key = text.text.trim();
        if (!(key in words) && !SAME.has(key) && /\p{L}{2}/u.test(key))
          missing.push(`${file}: ${key}`);
      }
    };
    const visit = (node: ts.Node) => {
      // Also what a list or a variable holds until it's shown: two words or more, as in a sentence.
      if (ts.isStringLiteral(node) && /^[A-Z][a-z']* .*[a-z]/.test(node.text)) check(node);
      if (ts.isCallExpression(node) && node.arguments.length > 0) {
        if (/^(tr|tr\.rich|pageTitle)$/.test(node.expression.getText())) check(node.arguments[0]);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return missing;
}
