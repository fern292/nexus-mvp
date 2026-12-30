/**
 * What may be in a note. The browser uses this too, to stop a secret before it is sent. It brings
 * a list of two thousand words along, so pages load it only when something is saved.
 */
import { english } from "viem/accounts";
import { looksSecret } from "@/lib/key-text";

/** The same as the text box on a coin's page allows. */
export const MAX_NOTE_LENGTH = 1000;
/** The shortest phrase a wallet can be restored with. */
const PHRASE_WORDS = 12;

const phraseWords = new Set<string>(english);

/** Twelve words in a row of the list that recovery phrases are made of, numbered or not. */
function hasPhrase(text: string): boolean {
  let count = 0;
  for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
    count = phraseWords.has(word) ? count + 1 : 0;
    if (count >= PHRASE_WORDS) return true;
  }
  return false;
}

/** Whether a private key or a recovery phrase is anywhere in a text. */
export const hasSecret = (text: string) =>
  hasPhrase(text) || text.split(/[^\w]+/).some(looksSecret);

/** Why a note can't be kept, or null when it can. */
export function noteProblem(text: string): string | null {
  if (text.length > MAX_NOTE_LENGTH) return "A note can have up to 1000 characters";
  if (hasSecret(text)) {
    return "That looks like a private key or a recovery phrase, which can spend your coins. Never write it down here.";
  }
  if (/[^\s@]+@[^\s@]+\.\p{L}{2,}/u.test(text)) {
    return "Leave out email addresses. A note is no place for who someone is.";
  }
  return null;
}
