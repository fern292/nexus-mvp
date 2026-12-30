import Link from "next/link";
import { ShareLink } from "@/components/ShareLink";
import { cardClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { GUIDES, guidesIn } from "@/lib/guides";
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
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader
        title={tr("Short guides")}
        subtitle={tr("Crypto in plain words, about two minutes each")}
      >
        <ShareLink path="/guides" title={tr("Crypto in plain words: short guides")} />
      </PageHeader>
      <ul className="space-y-4">
        {GUIDES.map((id) => (
          <li key={id}>
            <Link
              href={`/guides/${id}`}
              className={`${cardClass} block p-5 ring-1 ring-inset ring-transparent hover:ring-edge sm:p-6`}
            >
              <h2 className="text-xl font-medium">{guides[id].title}</h2>
              <p className="mt-1.5 text-base text-soft">{guides[id].short}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
