import { cache } from "react";
import { cookies, headers } from "next/headers";
import { type Language, LANGUAGE_COOKIE, readLanguage } from "@/lib/language";
import { wordsOf } from "@/lib/words";
import { makeRichTr } from "@/lib/rich-text";

/** The language of whoever asked for this page. */
export const getLanguage = cache(async (): Promise<Language> => {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  return readLanguage(jar.get(LANGUAGE_COOKIE)?.value, head.get("accept-language"));
});

export async function getTr() {
  const language = await getLanguage();
  return makeRichTr(language, wordsOf(language));
}

/** The name of a page, for its tab. */
export const pageTitle = (title: string) => async () => ({ title: (await getTr())(title) });
