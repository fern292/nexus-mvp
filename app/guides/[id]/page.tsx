import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import { HALVING } from "@/lib/halving";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { STAKING } from "@/lib/staking";
import { NETWORK_FEES } from "@/lib/fee-list";
import { STABLECOINS } from "@/lib/stable-list";
import { GENERAL_GUIDES, type GuideId, guidesIn, isGuide } from "@/lib/guides";
import { TAX_GUIDES, taxOfficeOf } from "@/lib/guides/tax-guides";
import { WORD_LIST } from "@/lib/word-list";
import { describePage, getLanguage, getTr } from "@/lib/language-server";

/** Pages that go with a guide, such as one that shows how it is right now. */
const NOW: Record<string, { href: string; label: string }> = {
  "what-are-network-fees": {
    href: NETWORK_FEES,
    label: "What does it cost to send right now?",
  },
  "how-to-spot-a-crypto-scam": {
    href: SCAM_CHECK,
    label: "Is this a crypto scam?",
  },
  "what-is-bitcoin": { href: HALVING, label: "When is the next Bitcoin halving?" },
  "what-happens-to-my-coins-if-i-die": {
    href: FAMILY_SHEET,
    label: "A sheet for your family",
  },
  "what-is-staking": { href: STAKING, label: "Staking calculator" },
  "what-is-a-stablecoin": { href: STABLECOINS, label: "Are stablecoins at $1?" },
};
const TAXES = "how-crypto-taxes-work";
const TAX_RULES_CHECKED = "2026-12-30";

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
  const office = taxOfficeOf(id);
  const list = (heading: string, ids: readonly GuideId[]) => (
    <nav aria-label={heading} className={`${cardClass} p-5 sm:p-8`}>
      <h2 className="mb-3 text-xl font-medium">{heading}</h2>
      <ul className="space-y-3">
        {ids
          .filter((other) => other !== id)
          .map((other) => (
            <li key={other}>
              <Link href={`/guides/${other}`} className={linkClass}>
                {guides[other].title}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader title={title} subtitle={tr("Explained in plain words")}>
        <Link href="/guides" className={linkClass}>
          {tr("All guides")}
        </Link>
        <Link href={WORD_LIST} className={linkClass}>
          {tr("Crypto words")}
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
        {id in NOW && (
          <p>
            <Link href={NOW[id].href} className={linkClass}>
              {tr(NOW[id].label)}
            </Link>
          </p>
        )}
        {office ? (
          <>
            <p>
              <Link href="/portfolio/taxes" className={linkClass}>
                {tr("Work out your own gains with Folioheron")}
              </Link>
            </p>
            <p className="text-base text-mute">
              {tr(
                "This goes for people who live there and buy coins for themselves, by the rules as we knew them on {0}. It leaves out exceptions and isn't tax advice.",
                tr.day(TAX_RULES_CHECKED)
              )}{" "}
              <a href={office} target="_blank" rel="noreferrer" className={linkClass}>
                {tr("Check with the tax office")}
              </a>
            </p>
          </>
        ) : (
          <p className="text-base text-mute">
            {tr("This explains how things work. It isn't advice on what to buy.")}
          </p>
        )}
      </article>
      {(office || id === TAXES) && list(tr("Crypto taxes by country"), TAX_GUIDES)}
      {list(tr("More guides"), office ? [TAXES] : GENERAL_GUIDES)}
    </div>
  );
}
