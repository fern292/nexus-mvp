import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { GUIDES, guidesIn, isGuide } from "@/lib/guides";
import { describePage, getLanguage, getTr } from "@/lib/language-server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isGuide(id)) return {};
  const { title, short } = guidesIn(await getLanguage())[id];
  return describePage({ path: `/guides/${id}`, title, description: short });
}

export default async function GuidePage({ params }: Props) {
  const { id } = await params;
  if (!isGuide(id)) notFound();
  const [tr, language] = await Promise.all([getTr(), getLanguage()]);
  const guides = guidesIn(language);
  const { title, short, parts } = guides[id];
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader title={title} subtitle={tr("Explained in plain words")}>
        <Link href="/guides" className={linkClass}>
          {tr("All guides")}
        </Link>
        <ShareLink path={`/guides/${id}`} title={title} />
      </PageHeader>
      <article className={`${cardClass} space-y-7 p-5 sm:p-8`}>
        <p className="text-xl leading-relaxed">{short}</p>
        {parts.map(([heading, ...text]) => (
          <section key={heading}>
            <h2 className="mb-2 text-xl font-medium">{heading}</h2>
            <div className="space-y-3 text-soft">
              {text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
        <p className="text-base text-mute">
          {tr("This explains how things work. It isn't advice on what to buy.")}
        </p>
      </article>
      <nav aria-labelledby="more-guides" className={`${cardClass} p-5 sm:p-8`}>
        <h2 id="more-guides" className="mb-3 text-xl font-medium">
          {tr("More guides")}
        </h2>
        <ul className="space-y-3">
          {GUIDES.filter((other) => other !== id).map((other) => (
            <li key={other}>
              <Link href={`/guides/${other}`} className={linkClass}>
                {guides[other].title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
