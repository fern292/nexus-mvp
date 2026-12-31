import Link from "next/link";
import { ShareLink } from "@/components/ShareLink";
import { cardClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { GENERAL_GUIDES, type GuideId, guidesIn } from "@/lib/guides";
import { TAX_GUIDES } from "@/lib/guides/tax-guides";
import { LEARN } from "@/lib/lessons";
import { QUIZ } from "@/lib/quiz";
import { WORD_LIST } from "@/lib/word-list";
import { getLanguage, getTr, publicPage } from "@/lib/language-server";

export const generateMetadata = publicPage({
  path: "/guides",
  title: "Crypto in plain words: short guides",
  description:
    "What Bitcoin, a stablecoin, a wallet and network fees are, and how to spot a scam. Each explained in about two minutes.",
});

export default async function GuidesPage() {
  const [tr, language] = await Promise.all([getTr(), getLanguage()]);
  const guides = guidesIn(language);
  const list = (ids: readonly GuideId[], Heading: "h2" | "h3" = "h2") => (
    <ul className="space-y-4">
      {ids.map((id) => (
        <li key={id}>
          <Link
            href={`/guides/${id}`}
            className={`${cardClass} block p-5 ring-1 ring-inset ring-transparent hover:ring-edge sm:p-6`}
          >
            <Heading className="text-xl font-medium">{guides[id].title}</Heading>
            <p className="mt-1.5 text-base text-soft">{guides[id].short}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader
        title={tr("Short guides")}
        subtitle={tr("Crypto in plain words, about two minutes each")}
      >
        <ShareLink path="/guides" title={tr("Crypto in plain words: short guides")} />
      </PageHeader>
      <Link
        href={LEARN}
        className={`${cardClass} block p-5 ring-1 ring-inset ring-transparent hover:ring-edge sm:p-6`}
      >
        <h2 className="text-xl font-medium">{tr("Learn crypto in 10 minutes")}</h2>
        <p className="mt-1.5 text-base text-soft">
          {tr("Six short lessons for complete beginners, with one question each")}
        </p>
      </Link>
      <Link
        href={QUIZ}
        className={`${cardClass} block p-5 ring-1 ring-inset ring-transparent hover:ring-edge sm:p-6`}
      >
        <h2 className="text-xl font-medium">{tr("A short crypto quiz")}</h2>
        <p className="mt-1.5 text-base text-soft">
          {tr("Ten questions, with a plain explanation after each one")}
        </p>
      </Link>
      <Link
        href={WORD_LIST}
        className={`${cardClass} block p-5 ring-1 ring-inset ring-transparent hover:ring-edge sm:p-6`}
      >
        <h2 className="text-xl font-medium">{tr("Crypto words, explained simply")}</h2>
        <p className="mt-1.5 text-base text-soft">
          {tr("From airdrop to whale: look up a word you came across.")}
        </p>
      </Link>
      {list(GENERAL_GUIDES)}
      <h2 id="taxes" className="pt-4 text-2xl font-semibold">
        {tr("Crypto taxes by country")}
      </h2>
      {list(TAX_GUIDES, "h3")}
    </div>
  );
}
