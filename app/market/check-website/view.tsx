"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { AddressField, type Remark, Remarks } from "@/components/Remarks";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, Panel } from "@/components/ui";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE, readWebsite, type SiteReading } from "@/lib/check-website";
import type { Tr } from "@/lib/language";
import { OFFICIAL, type OfficialSite, SITES_CHECKED } from "@/lib/official-sites";
import { SCAM_CHECK } from "@/lib/scam-signs";

type Read = Extract<SiteReading, { state: "read" }>;

const GROUPS: Array<[OfficialSite["group"], string]> = [
  ["exchange", "Exchanges"],
  ["wallet", "Wallets"],
  ["other", "Others"],
];

function remarkOnAlike({ site, trick }: NonNullable<Read["alike"]>, owner: string, tr: Tr): Remark {
  const real = site.sites[0];
  if (trick === "name" && site.kind === "word") {
    return {
      tone: "careful",
      title: tr("It has the name {0} in it, but isn't an address of theirs we know", site.name),
      text: tr(
        "It can belong to someone else who is honest. If you were looking for {0}, go to {1}.",
        site.name,
        real
      ),
    };
  }
  const texts = {
    at: tr("Everything before the @ is ignored. This leads to {0}, not to {1}.", owner, real),
    front: tr(
      "{0} is only written in front. What counts is the end, and that is {1}.",
      real,
      owner
    ),
    spelling: tr(
      "It is spelled almost like {0}, but not quite. Scammers buy such addresses and hope that nobody looks closely.",
      real
    ),
    name: tr(
      "It has the name in it, but {0} uses {1}. Anyone can buy an address with a famous name in it.",
      site.name,
      real
    ),
  };
  return {
    tone: "stop",
    title: tr("Don't sign in there: it isn't an address of {0} we know", site.name),
    text: texts[trick],
  };
}

function remarkOnOfficial({ official, isEmail }: Read, tr: Tr): Remark {
  const { name } = official!;
  return isEmail
    ? {
        tone: "careful",
        title: tr("What is after the @ belongs to {0}", name),
        text: tr(
          "But an email can show any sender, also a false one. Don't click on links in it. Go to the website yourself."
        ),
      }
    : {
        tone: "good",
        title: tr("This is a real address of {0}", name),
        text: tr(
          "Before you sign in, look at the top of your browser once more: the same has to be there."
        ),
      };
}

/** Everything to say about the address of a website, the worst first. */
function writeRemarks(read: Read, tr: Tr): Remark[] {
  if (read.official) return [remarkOnOfficial(read, tr)];
  const remarks: Remark[] = [];
  if (read.alike) remarks.push(remarkOnAlike(read.alike, read.owner, tr));
  if (read.isNumber) {
    remarks.push({
      tone: "stop",
      title: tr("It is a number instead of a name"),
      text: tr("Companies use their name. Don't type anything there."),
    });
  }
  if (read.hasOddLetters && !read.alike) {
    remarks.push({
      tone: "careful",
      title: tr("It has accents or letters of another alphabet in it"),
      text: tr("Some look just like ours, so the address can seem to be another one."),
    });
  }
  if (read.isShort) {
    remarks.push({
      tone: "careful",
      title: tr("This short link hides where it leads"),
      text: tr("Don't open it to find out. Ask whoever sent it for the whole address."),
    });
  }
  if (read.isFree) {
    remarks.push({
      tone: "careful",
      title: tr("Anyone can make a page there for free"),
      text: tr("An exchange or a wallet wouldn't ask you to sign in on such a page."),
    });
  }
  if (remarks.length === 0) {
    remarks.push({
      tone: "careful",
      title: tr("Folioheron doesn't know {0}", read.owner),
      text: tr(
        "That doesn't mean it is bad, and it doesn't mean it is safe. Search for its name together with the word “scam”, and ask someone you trust."
      ),
    });
  }
  return remarks;
}

const SECRET = (tr: Tr): Remark => ({
  tone: "stop",
  title: tr("That looks like a private key or a recovery phrase"),
  text: tr(
    "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone."
  ),
});

function Answer({ reading }: { reading: SiteReading }) {
  const tr = useTr();
  if (reading.state !== "read") {
    return (
      <Remarks
        remarks={[
          reading.state === "secret"
            ? SECRET(tr)
            : {
                tone: "careful",
                title: tr("That isn't the address of a website"),
                text: tr("Copy the whole link again, such as https://example.com"),
              },
        ]}
      />
    );
  }
  const { host, owner, alike } = reading;
  return (
    <>
      <p className="break-all font-mono text-lg">
        <span className="text-mute">{host.slice(0, host.length - owner.length)}</span>
        <strong>{owner}</strong>
      </p>
      <Remarks remarks={writeRemarks(reading, tr)} />
      {alike && (
        <p>
          <a
            href={`https://${alike.site.sites[0]}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {tr("Go to the real {0}", alike.site.sites[0])}
          </a>
        </p>
      )}
    </>
  );
}

/** Whether a link leads to whom it seems to. */
export function CheckWebsiteView() {
  const tr = useTr();
  const [text, setText] = useState("");
  const [hadSecret, setHadSecret] = useState(false);
  const reading: SiteReading | null = hadSecret ? { state: "secret" } : readWebsite(text);
  const title = tr("Is this website real?");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("See whether a link leads to a well-known exchange or wallet, or to a copy")}
      >
        <ShareLink path={CHECK_WEBSITE} title={title} />
      </PageHeader>
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <AddressField
          label={tr("Link or email address")}
          hint={tr("Paste it here, without opening it")}
          value={text}
          onChange={(typed) => {
            // It goes as soon as it is seen, so that nobody else sees it on the screen.
            const isSecret = readWebsite(typed)?.state === "secret";
            setHadSecret(isSecret);
            setText(isSecret ? "" : typed);
          }}
        />
        <p className="flex items-start gap-2 text-sm text-mute">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
          {tr("Everything is checked in your browser. The link isn't opened or sent to anyone.")}
        </p>
      </section>
      <div aria-live="polite">
        {reading && (
          <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
            <Answer reading={reading} />
          </section>
        )}
      </div>
      <Panel title={tr("How to stay safe")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "Read an address from the end. In login.example.com the owner is example.com, and whatever is before that can be anything."
            )}
          </li>
          <li>
            {tr(
              "The first result of a search can be an advert that a scammer paid for. Save the real address as a bookmark and use that."
            )}
          </li>
          <li>
            {tr(
              "The small lock in the browser only says that nobody can listen in. Fake websites have it too."
            )}
          </li>
          <li>
            {tr("No real website asks for your recovery phrase, also not to check or save it.")}
          </li>
        </ul>
      </Panel>
      <section className={`${cardClass} space-y-5 p-5 sm:p-6`}>
        <div>
          <h2 className="text-lg font-medium">{tr("The real addresses")}</h2>
          <p className="text-[0.9375rem] text-mute">
            {tr(
              "Being on this list only means that the address is right, not that we recommend it."
            )}
          </p>
        </div>
        {GROUPS.map(([group, heading]) => (
          <div key={group}>
            <h3 className="mb-2 font-medium">{tr(heading)}</h3>
            <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-3">
              {OFFICIAL.filter((o) => o.group === group).map(({ name, sites }) => (
                <li key={name} className="flex flex-wrap items-baseline gap-x-2 text-[0.9375rem]">
                  <span>{name}</span>
                  <a
                    href={`https://${sites[0]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} py-1`}
                  >
                    {sites[0]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(SITES_CHECKED))}
        </p>
      </section>
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href={SCAM_CHECK} className={linkClass}>
          {tr("Is this a crypto scam?")}
        </Link>
        <Link href={CHECK_ADDRESS} className={linkClass}>
          {tr("Check an address before you send")}
        </Link>
      </nav>
    </div>
  );
}
