import type { GuideText } from "@/lib/guides";

/** Every country has the same parts, so only their headings are said once in each language. */
type Parts<T> = [taxed: T, rate: T, gain: T, losses: T, rewards: T, reporting: T];

export const inParts =
  (headings: Parts<string>) =>
  (title: string, short: string, ...texts: Parts<string>): GuideText => ({
    title,
    short,
    parts: headings.map((heading, i) => [heading, texts[i]]),
  });
