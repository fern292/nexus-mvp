import { expect, it } from "vitest";
import { hasSecret } from "@/lib/note-text";

const PHRASE = "legal winner thank year wave sausage worth useful legal winner thank yellow";

it("finds a recovery phrase or a key anywhere in a text", () => {
  expect(hasSecret(PHRASE)).toBe(true);
  expect(hasSecret(`The words of my Ledger are: ${PHRASE.toUpperCase()}. Keep them safe!`)).toBe(
    true
  );
  const numbered = PHRASE.split(" ").map((word, i) => `${i + 1}. ${word}`);
  expect(hasSecret(numbered.join("\n"))).toBe(true);
  expect(hasSecret(`key: 0x${"4c0883a6".repeat(8)}`)).toBe(true);
});

it("leaves what people write alone", () => {
  for (const text of [
    "",
    "The device is in the desk, and the envelope with the phrase is in the safe at the bank.",
    "Call my sister Ana first. She knows where the small black device is and how to use it.",
    "El aparato está en el cajón del escritorio y el sobre con la frase en la caja fuerte.",
    "Address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, PIN written down at the bank",
  ]) {
    expect(hasSecret(text), text).toBe(false);
  }
});
