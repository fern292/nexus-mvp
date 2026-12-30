import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("is where files that the server runs too take their looks from", () => {
  const wrong = ["app", "components"]
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" }).map((name) => join(dir, name))
    )
    .filter((name) => name.endsWith(".tsx"))
    .filter((name) => {
      const text = readFileSync(name, "utf8");
      // From a file for the browser, the server gets something that isn't a text.
      return (
        !text.startsWith('"use client"') &&
        /import \{[^}]*(Class|Button)\b[^}]*\} from "@\/components\/ui"/.test(text)
      );
    });
  expect(wrong).toEqual([]);
});
