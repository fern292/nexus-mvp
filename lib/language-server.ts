import { cache } from "react";
import type { Metadata } from "next";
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

interface PublicPage {
  /** Its one address, however someone got there. */
  path: string;
  title: string;
  description: string;
  /** The title already says Folioheron. */
  isWholeTitle?: boolean;
  /** What a shared link shows, when that isn't the same as for every other page. */
  picture?: string;
}

/**
 * What search engines and shared links say about a page that is open to all. Every other page
 * asks not to be listed (see app/layout.tsx).
 */
export const describePage = ({
  path,
  title,
  description,
  isWholeTitle = false,
  picture = "/share.png",
}: PublicPage): Metadata => ({
  title: isWholeTitle ? { absolute: title } : title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    type: "website",
    siteName: "Folioheron",
    images: [{ url: picture, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: [picture] },
});

/** The same, for a page whose texts are always the same. */
export const publicPage = (page: PublicPage) => async () => {
  const tr = await getTr();
  return describePage({ ...page, title: tr(page.title), description: tr(page.description) });
};
