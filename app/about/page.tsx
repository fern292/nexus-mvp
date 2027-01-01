import { getTr, publicPage } from "@/lib/language-server";
import Link from "next/link";
import { PlainList, PlainSection } from "@/components/PlainSection";
import { linkClass } from "@/components/styles";
import { Values } from "@/components/Values";
import { ABOUT, CORE_VALUE } from "@/lib/values";

export const generateMetadata = publicPage({
  path: ABOUT,
  title: "About Folioheron",
  description: CORE_VALUE,
});

export default async function AboutPage() {
  const tr = await getTr();
  return (
    <div className="mx-auto max-w-4xl space-y-5 text-lg leading-relaxed">
      <header className="pb-3">
        <h1 className="font-medium text-soft">{tr("About Folioheron")}</h1>
        <p className="mt-2 text-balance text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
          {tr(CORE_VALUE)}
        </p>
      </header>
      <Values heading="h2" />
      <PlainSection id="why" icon="stack" title={tr("Why Folioheron exists")}>
        <p className="text-soft">
          {tr(
            "Crypto ends up in many places: a wallet here, an exchange there. That makes it hard to see what you have, what it cost and how it's doing. Folioheron puts it all on one page and explains it in plain words."
          )}
        </p>
      </PlainSection>
      <PlainSection id="name" icon="eye" title={tr("Where the name comes from")}>
        <p className="text-soft">
          {tr(
            "Folio is short for portfolio. A heron is a bird that stands still and watches before it moves. That's the idea: take a calm look first, then decide."
          )}
        </p>
      </PlainSection>
      <PlainSection id="not" icon="lock" title={tr("What Folioheron doesn't do")}>
        <PlainList
          items={[
            tr("It doesn't sell coins or keep them for you."),
            tr("It can't send, swap or spend anything in your wallet."),
            tr("It doesn't give financial advice. What to buy or sell is up to you."),
          ]}
        />
      </PlainSection>
      <p className="flex flex-wrap gap-x-6 gap-y-2 px-1">
        <Link href="/privacy" className={linkClass}>
          {tr("Privacy")}
        </Link>
        <Link href="/help" className={linkClass}>
          {tr("Help")}
        </Link>
      </p>
    </div>
  );
}
