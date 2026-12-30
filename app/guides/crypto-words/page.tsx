import Link from "next/link";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { guidesIn } from "@/lib/guides";
import { HELP_WORDS } from "@/lib/help-words";
import { getLanguage, getTr, publicPage } from "@/lib/language-server";
import { WORD_IDS, WORD_LIST } from "@/lib/word-list";
import { GUIDE_ABOUT, wordsIn } from "@/lib/crypto-words";

export const generateMetadata = publicPage({
  path: WORD_LIST,
  title: "Crypto words, explained simply",
  description:
    "What market cap, blockchain, staking, airdrop, halving and other crypto words mean, each in two or three plain sentences.",
});

export default async function WordsPage() {
  const [tr, language] = await Promise.all([getTr(), getLanguage()]);
  const texts = wordsIn(language);
  const guides = guidesIn(language);
  const words = [
    // Those that Help explains to someone new. The others there are about Folioheron itself.
    ...HELP_WORDS.flatMap(({ id, word, means }) =>
      id ? [{ id, word: tr(word), means: tr(means) }] : []
    ),
    ...WORD_IDS.map((id) => ({ id, word: texts[id][0], means: texts[id][1] })),
  ].sort((a, b) => a.word.localeCompare(b.word, tr.locale, { numeric: true }));
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader
        title={tr("Crypto words, explained simply")}
        subtitle={tr("In alphabetical order")}
      >
        <Link href="/guides" className={linkClass}>
          {tr("All guides")}
        </Link>
        <ShareLink path={WORD_LIST} title={tr("Crypto words, explained simply")} />
      </PageHeader>
      <nav aria-label={tr("Go to a word")} className={`${cardClass} p-5 sm:p-8`}>
        <ul className="flex flex-wrap gap-x-5 gap-y-2.5 text-base">
          {words.map(({ id, word }) => (
            <li key={id}>
              <a href={`#${id}`} className={linkClass}>
                {word}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <dl className={`${cardClass} space-y-3 p-3 sm:p-5`}>
        {words.map(({ id, word, means }) => {
          const guide = GUIDE_ABOUT[id];
          return (
            <div
              key={id}
              id={id}
              className="scroll-mt-20 rounded-2xl p-3 target:bg-raised target:ring-1 target:ring-inset target:ring-edge"
            >
              <dt className="text-xl font-medium">{word}</dt>
              <dd className="mt-1 text-soft">
                {means}
                {guide && (
                  <>
                    {" "}
                    <Link href={`/guides/${guide}`} className={linkClass}>
                      {guides[guide].title}
                    </Link>
                  </>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="text-base text-mute">
        {tr("This explains how things work. It isn't advice on what to buy.")}
      </p>
    </div>
  );
}
