"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { askLabel } from "@/components/AskFields";
import { Icon, type IconName } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, inputClass, linkClass, PageHeader } from "@/components/ui";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { type MarketCoin, useApi, type Wallet } from "@/lib/client-api";
import type { Tr } from "@/lib/language";
import { NETWORKS } from "@/lib/networks";
import type { AddressKind, Reading } from "@/lib/read-address";

type Reader = typeof import("@/lib/read-address");
type Found = Extract<Reading, { state: "read" }>;

const KINDS: Record<AddressKind, string> = {
  ethereum: "Ethereum",
  bitcoin: "Bitcoin",
  "bitcoin-test": "Bitcoin",
  solana: "Solana",
  tron: "Tron",
  litecoin: "Litecoin",
  dogecoin: "Dogecoin",
  cardano: "Cardano",
  xrp: "XRP",
};

interface Remark {
  tone: "good" | "careful" | "stop";
  title: string;
  text?: string;
}

const LOOKS: Record<Remark["tone"], { icon: IconName; ink: string }> = {
  good: { icon: "check", ink: "text-gain" },
  careful: { icon: "warning", ink: "text-warn" },
  stop: { icon: "close", ink: "text-loss" },
};

function remarkOnNetwork({ kind }: Found, tr: Tr): Remark {
  if (kind === "bitcoin-test") {
    return {
      tone: "stop",
      title: tr("This address is for Bitcoin's test network"),
      text: tr("Coins there have no value. Real bitcoins can't arrive at it."),
    };
  }
  if (kind === "ethereum") {
    return {
      tone: "good",
      title: tr("An address on Ethereum and networks like it"),
      text: tr(
        "It is the same on {0}. Coins arrive on the network you send them on, so ask which one the other side wants. Exchanges often take only some.",
        NETWORKS.map((n) => n.name).join(", ")
      ),
    };
  }
  return {
    tone: "good",
    title: tr("An address on {0}", KINDS[kind]),
    text: tr("Only send coins to it on the {0} network. Anything else is lost.", KINDS[kind]),
  };
}

function remarkOnCheck({ kind, check }: Found, tr: Tr): Remark {
  if (check === "right") {
    return {
      tone: "good",
      title: tr("It wasn't mistyped"),
      text: tr("Such an address has a check built in, and that is right."),
    };
  }
  if (check === "wrong") {
    return {
      tone: "stop",
      title: tr("Don't use it: a letter is wrong or missing"),
      text: tr(
        "The check built into it doesn't fit. Copy the address again from where you got it."
      ),
    };
  }
  return {
    tone: "careful",
    title: tr("A typing mistake can't be seen here"),
    text:
      kind === "solana"
        ? tr("Addresses on Solana have no check built in, so compare the whole address.")
        : tr(
            "Its letters are all small or all large. With both, a check is built in. Compare the whole address."
          ),
  };
}

/** Everything to say about an address, by what is known without asking anyone. */
function writeRemarks(
  found: Found,
  reader: Reader,
  known: { wallets: Wallet[]; market: MarketCoin[] },
  tr: Tr
): Remark[] {
  const { text } = found;
  const network = remarkOnNetwork(found, tr);
  if (found.check === "wrong") return [remarkOnCheck(found, tr), network];
  if (network.tone === "stop") return [network];
  const remarks: Remark[] = [];
  const nameOf = (w: Wallet) => w.label || w.ensName || tr("your wallet");
  const own = known.wallets.find((w) => reader.isSame(w.address, text));
  const token = found.kind === "ethereum" ? reader.findToken(text, known.market) : null;
  const published = reader.PUBLISHED.find((p) => reader.isSame(p.address, text));
  if (found.isNobody) {
    remarks.push({
      tone: "stop",
      title: tr("Nobody has the key to this address"),
      text: tr("Whatever is sent there is gone for good."),
    });
  }
  if (token) {
    remarks.push({
      tone: "stop",
      title: tr("This is the contract of {0}, not a wallet", token.name),
      text: tr("Coins sent to a contract are usually lost. Ask for the address of the wallet."),
    });
  }
  if (own) {
    remarks.push({
      tone: "good",
      title: tr("It is in your list of wallets: {0}", nameOf(own)),
      text: tr("Every letter is the same."),
    });
  } else if (published) {
    remarks.push({
      tone: "good",
      title: tr("{0} made this address public", published.name),
    });
  }
  const twin = own
    ? undefined
    : [
        ...known.wallets.map((w) => ({ address: w.address, name: nameOf(w) })),
        ...reader.PUBLISHED,
      ].find((k) => reader.looksLike(k.address, text));
  if (twin) {
    remarks.push({
      tone: "stop",
      title: tr("It looks like {0}, but it is another address", twin.name),
      text: tr(
        "It begins and ends the same and differs in the middle. Scammers make such addresses and hope that people only look at the ends."
      ),
    });
  }
  return [...remarks, network, remarkOnCheck(found, tr)];
}

/** In groups of four, which are easier to compare. Those that differ from another stand out. */
function Letters({ text, other }: { text: string; other?: string }) {
  const tr = useTr();
  const groups = text.match(/.{1,4}/g) ?? [];
  const others = other?.match(/.{1,4}/g) ?? [];
  const plain = (t: string | undefined) => (/^(0x|bc1)/i.test(text) ? t?.toLowerCase() : t);
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-lg">
      {groups.map((group, i) => {
        const isOther = other !== undefined && plain(group) !== plain(others[i]);
        return isOther ? (
          <mark
            key={i}
            title={tr("Different")}
            className="rounded bg-transparent font-bold text-loss underline"
          >
            {group}
          </mark>
        ) : (
          <span key={i}>{group}</span>
        );
      })}
    </p>
  );
}

function Remarks({ remarks }: { remarks: Remark[] }) {
  return (
    <ul className="space-y-4">
      {remarks.map(({ tone, title, text }) => (
        <li key={title} className="flex gap-3">
          <Icon name={LOOKS[tone].icon} className={`mt-0.5 h-6 w-6 shrink-0 ${LOOKS[tone].ink}`} />
          <div className="min-w-0">
            <p
              className={`break-words text-lg font-medium ${tone === "good" ? "" : LOOKS[tone].ink}`}
            >
              {title}
            </p>
            {text && <p className="max-w-prose text-[0.9375rem] text-soft">{text}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What to say when it isn't an address at all. */
function remarkOnOther(reading: Exclude<Reading, Found>, tr: Tr): Remark {
  if (reading.state === "secret") {
    return {
      tone: "stop",
      title: tr("That looks like a private key or a recovery phrase"),
      text: tr(
        "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone."
      ),
    };
  }
  if (reading.state === "name") {
    return {
      tone: "careful",
      title: tr("{0} is a name, not an address", reading.text),
      text: tr(
        "Your wallet looks up the address behind it. Copy that one from your wallet and check it here."
      ),
    };
  }
  if (reading.state === "length") {
    return {
      tone: "stop",
      title: tr("Don't use it: the length is wrong"),
      text: tr(
        "An address on Ethereum has {0} letters and digits, and this one has {1}.",
        42,
        reading.has
      ),
    };
  }
  return {
    tone: "careful",
    title: tr("Folioheron doesn't know this kind of address"),
    text: tr(
      "Something may be missing, or it belongs to a network that isn't known here. Copy it again to be sure."
    ),
  };
}

function Comparison({ first, second, reader }: { first: string; second: string; reader: Reader }) {
  const tr = useTr();
  const at = reader.firstDifference(first, second);
  if (at === null) {
    return (
      <Remarks remarks={[{ tone: "good", title: tr("Both are the same, letter by letter") }]} />
    );
  }
  return (
    <div className="space-y-4">
      <Remarks
        remarks={[
          {
            tone: "stop",
            title: tr("Don't send: these are two different addresses"),
            text: reader.looksLike(first, second)
              ? tr(
                  "It begins and ends the same and differs in the middle. Scammers make such addresses and hope that people only look at the ends."
                )
              : tr("They differ from letter {0} on.", at),
          },
        ]}
      />
      <Letters text={first} other={second} />
      <Letters text={second} other={first} />
    </div>
  );
}

function AddressField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (text: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={askLabel}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${inputClass} font-mono`}
      />
    </div>
  );
}

/** What an address is, before someone sends coins to it. */
export function CheckAddressView() {
  const tr = useTr();
  const isSignedIn = useSession().status === "authenticated";
  // It brings what is needed to check every kind of address, so the page shows without it first.
  const [reader, setReader] = useState<Reader>();
  useEffect(() => void import("@/lib/read-address").then(setReader), []);
  const [texts, setTexts] = useState({ first: "", second: "" });
  const [hadSecret, setHadSecret] = useState(false);
  const isEmpty = !texts.first.trim();
  const wallets = useApi<{ data: Wallet[] }>("/api/wallets", isSignedIn);
  const market = useApi<{ data: MarketCoin[] }>("/api/market", !isEmpty);
  const reading = reader?.readAddress(texts.first) ?? null;
  const second = texts.second.trim() && reader ? reader.cleanAddress(texts.second) : "";

  const type = (change: Partial<typeof texts>) => {
    const text = Object.values(change)[0]!;
    // It goes as soon as it is seen, so that nobody else sees it on the screen.
    const isSecret = reader?.readAddress(text)?.state === "secret";
    setHadSecret(isSecret);
    setTexts((old) => ({ ...old, ...(isSecret ? { first: "", second: "" } : change) }));
  };

  const title = tr("Check an address before you send");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("See which network it belongs to and whether something is wrong with it")}
      >
        <ShareLink path={CHECK_ADDRESS} title={title} />
      </PageHeader>
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <AddressField
          label={tr("Address")}
          hint={tr("Paste the address here")}
          value={texts.first}
          onChange={(first) => type({ first })}
        />
        <AddressField
          label={tr("Compare with another (optional)")}
          hint={tr("Such as the one your wallet shows now")}
          value={texts.second}
          onChange={(second) => type({ second })}
        />
        <p className="flex items-start gap-2 text-sm text-mute">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
          {tr("Everything is checked in your browser. The address isn't sent to Folioheron.")}
        </p>
      </section>
      <div aria-live="polite" className="space-y-5">
        {hadSecret && (
          <section className={`${cardClass} p-5 sm:p-6`}>
            <Remarks remarks={[remarkOnOther({ state: "secret" }, tr)]} />
          </section>
        )}
        {reader && reading && (
          <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
            {reading.state === "read" ? (
              <>
                <Letters text={reading.text} />
                <Remarks
                  remarks={writeRemarks(
                    reading,
                    reader,
                    { wallets: wallets.data?.data ?? [], market: market.data?.data ?? [] },
                    tr
                  )}
                />
              </>
            ) : (
              <Remarks remarks={[remarkOnOther(reading, tr)]} />
            )}
          </section>
        )}
        {reader && reading?.state === "read" && second && (
          <section
            aria-label={tr("The two next to each other")}
            className={`${cardClass} p-5 sm:p-6`}
          >
            <Comparison first={reading.text} second={second} reader={reader} />
          </section>
        )}
      </div>
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Before you send")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>{tr("Compare the whole address, not only how it begins and ends.")}</li>
          <li>
            {tr(
              "Ask the receiver for the address. Don't copy it from your past transactions, where scammers place lookalikes."
            )}
          </li>
          <li>
            {tr(
              "After pasting, look again. Some harmful programs swap an address while it is being copied."
            )}
          </li>
          <li>{tr("Send a small amount first, and the rest once it has arrived.")}</li>
          <li>
            {tr(
              "Nobody can bring back what was sent. This page can't tell whether the person behind an address is honest."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/guides/how-to-spot-a-crypto-scam" className={linkClass}>
            {tr("How to spot a crypto scam")}
          </Link>
          <Link href="/market/fees" className={linkClass}>
            {tr("What does it cost to send right now?")}
          </Link>
        </p>
      </section>
    </div>
  );
}
