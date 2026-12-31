"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { AddressField, type Remark, Remarks } from "@/components/Remarks";
import { ShareLink } from "@/components/ShareLink";
import {
  cardClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { type MarketCoin, useApi } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import { coinsFor, GET_PAID, type Way, WAYS } from "@/lib/get-paid";
import { isAmount } from "@/lib/had-bought";
import type { Tr } from "@/lib/language";
import type { Reading } from "@/lib/read-address";
import { looks, variablesOf } from "@/lib/theme";
import { readNumber } from "@/lib/typed-number";

type Reader = typeof import("@/lib/read-address");
/** A code is read best in black on white, whatever someone's screen looks like. */
const PAPER = variablesOf(looks.light);

/** Why coins can't arrive at an address. Null when they can. */
function refuse(reading: Reading, reader: Reader, market: MarketCoin[], tr: Tr): Remark | null {
  if (reading.state === "secret") {
    return {
      tone: "stop",
      title: tr("That looks like a private key or a recovery phrase"),
      text: tr(
        "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone."
      ),
    };
  }
  if (reading.state !== "read" || !WAYS[reading.kind]) {
    return {
      tone: "careful",
      title: tr("That isn't an address coins can be sent to"),
      text: tr("In your wallet or at your exchange, choose “Receive” and copy the address there."),
    };
  }
  if (reading.check === "wrong") {
    return {
      tone: "stop",
      title: tr("Don't use it: a letter is wrong or missing"),
      text: tr(
        "The check built into it doesn't fit. Copy the address again from where you got it."
      ),
    };
  }
  const token = reading.kind === "ethereum" ? reader.findToken(reading.text, market) : null;
  if (reading.isNobody || token) {
    return {
      tone: "stop",
      title: token
        ? tr("This is the contract of {0}, not a wallet", token.name)
        : tr("Nobody has the key to this address"),
      text: tr("Whatever is sent there is gone for good."),
    };
  }
  return null;
}

function Request({
  way,
  address,
  coins,
  money,
}: {
  way: Way;
  address: string;
  /** How many, with every digit. */
  coins: string;
  /** About how much that is, where it was asked for in money. */
  money: string | null;
}) {
  const tr = useTr();
  const id = useId();
  const [isPlain, setPlain] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  const code = way.link && !isPlain ? way.link(address, coins) : address;
  const amount = `${coins} ${way.symbol}`;
  const about = money && tr("about {0}", money);
  const message = [
    tr("Please send {0} on the {1} network to this address:", amount, way.network),
    address,
    about && `(${about})`,
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <>
      <article
        data-sheet
        aria-label={tr("Your payment request")}
        style={PAPER}
        className="space-y-4 rounded-2xl bg-panel p-5 text-center text-ink sm:p-8"
      >
        <div>
          <h2 className="break-words text-3xl font-semibold">{tr("Please pay {0}", amount)}</h2>
          {about && <p className="text-lg text-soft">{about}</p>}
        </div>
        <div className="mx-auto w-fit max-w-full rounded-xl bg-white p-4">
          <QRCodeSVG
            value={code}
            size={240}
            title={tr("Code to scan with a wallet")}
            className="h-auto max-w-full"
          />
        </div>
        <div>
          <p className="font-medium">{tr("Only on the {0} network", way.network)}</p>
          <p className="break-all font-mono text-sm">{address}</p>
        </div>
        {code === address && (
          <p className="text-[0.9375rem] text-soft">
            {tr("The code only holds the address. Type the amount yourself.")}
          </p>
        )}
      </article>
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        {way.link && (
          <div>
            <label htmlFor={id} className={askLabel}>
              {tr("What the code holds")}
            </label>
            <Select
              id={id}
              className="w-full"
              value={isPlain ? "address" : "all"}
              onChange={(e) => setPlain(e.target.value === "address")}
            >
              <option value="all">{tr("The address and the amount")}</option>
              <option value="address">{tr("Only the address, if a wallet can't read it")}</option>
            </Select>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() =>
              navigator.clipboard.writeText(message).then(
                () => setCopied(true),
                () => setCopied(false)
              )
            }
            className={primaryButton}
          >
            {tr("Copy as a message")}
          </button>
          <button onClick={() => window.print()} className={secondaryButton}>
            {tr("Print")}
          </button>
        </div>
        <p role="status" className="text-sm text-mute empty:hidden">
          {copied === true && tr("Copied. Paste it into an email or a chat.")}
          {copied === false && tr("This browser didn't allow that.")}
        </p>
      </section>
    </>
  );
}

function Amount({
  ways,
  address,
  market,
}: {
  ways: Way[];
  address: string;
  /** Undefined while it loads. */
  market: MarketCoin[] | undefined;
}) {
  const tr = useTr();
  const wayId = useId();
  const unitId = useId();
  const { code, perUsd } = tr.currency;
  const [chosen, setChosen] = useState(ways[0].id);
  const [text, setText] = useState("");
  const [isMoney, setMoney] = useState(true);
  const way = ways.find((w) => w.id === chosen) ?? ways[0];
  const typed = readNumber(text);
  const priceUsd = way.isDollar ? 1 : market?.find((c) => c.contract === way.contract)?.price;
  const isPriceless = isMoney && market !== undefined && !priceUsd;
  const coins =
    isAmount(typed) && (!isMoney || priceUsd)
      ? coinsFor(isMoney ? typed / perUsd / priceUsd! : typed, way)
      : null;
  return (
    <>
      <section
        aria-label={tr("What you are owed")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-3 sm:p-6`}
      >
        <div>
          <label htmlFor={wayId} className={askLabel}>
            {tr("What you want to get")}
          </label>
          <Select
            id={wayId}
            className="w-full"
            value={way.id}
            onChange={(e) => setChosen(e.target.value)}
          >
            {ways.map((w) => (
              <option key={w.id} value={w.id}>
                {tr("{0} on {1}", w.symbol, w.network)}
              </option>
            ))}
          </Select>
        </div>
        <NumberField
          label={tr("How much")}
          text={text}
          isRight={text === "" || isAmount(typed)}
          onType={setText}
        />
        <div>
          <label htmlFor={unitId} className={askLabel}>
            {tr("Counted in")}
          </label>
          <Select
            id={unitId}
            className="w-full"
            value={isMoney ? "money" : "coins"}
            onChange={(e) => setMoney(e.target.value === "money")}
          >
            <option value="money">{code}</option>
            <option value="coins">{way.symbol === code ? tr("coins") : way.symbol}</option>
          </Select>
        </div>
      </section>
      {isPriceless ? (
        <Notice tone="warning">
          {tr("We don't know the price right now. Count it in {0} instead.", way.symbol)}
        </Notice>
      ) : coins ? (
        <Request
          way={way}
          address={address}
          coins={coins}
          money={isMoney ? formatUsd(typed, { code, perUsd: 1 }) : null}
        />
      ) : (
        <p className="text-mute">{tr("Type how much you want to get.")}</p>
      )}
    </>
  );
}

/** A request someone else can scan. Nothing that is typed leaves the browser. */
export function GetPaidView() {
  const tr = useTr();
  // It brings what is needed to check every kind of address, so the page shows without it first.
  const [reader, setReader] = useState<Reader>();
  useEffect(() => void import("@/lib/read-address").then(setReader), []);
  const [text, setText] = useState("");
  const [hadSecret, setHadSecret] = useState(false);
  const market = useApi<{ data: MarketCoin[] }>("/api/market");
  const reading: Reading | null = hadSecret
    ? { state: "secret" }
    : (reader?.readAddress(text) ?? null);
  const refused = reader && reading && refuse(reading, reader, market.data?.data ?? [], tr);
  const ways = reading?.state === "read" && !refused ? WAYS[reading.kind] : undefined;
  const title = tr("Get paid in crypto");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("A payment request with a code that the other side scans")}
      >
        <ShareLink path={GET_PAID} title={title} />
      </PageHeader>
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <AddressField
          label={tr("Your own address, where the coins should arrive")}
          hint={tr("Paste the address here")}
          value={text}
          onChange={(typed) => {
            // It goes as soon as it is seen, so that nobody else sees it on the screen.
            const isSecret = reader?.readAddress(typed)?.state === "secret";
            setHadSecret(isSecret);
            setText(isSecret ? "" : typed);
          }}
        />
        {refused && <Remarks remarks={[refused]} />}
        <p className="flex items-start gap-2 text-sm text-mute">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
          {tr("The request is made in your browser. Nothing you type is sent to Folioheron.")}
        </p>
      </section>
      {reading?.state === "read" && ways && (
        <Amount
          key={reading.kind}
          ways={ways}
          address={reading.text}
          market={market.data?.data ?? (market.error ? [] : undefined)}
        />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "Compare the address on the request with the one in your wallet before you show it to anyone. A payment to a wrong address can't be undone."
            )}
          </li>
          <li>
            {tr(
              "If the address belongs to an exchange, it only takes certain coins and networks. For XRP it also needs a number, called a tag, which isn't in this code."
            )}
          </li>
          <li>
            {tr(
              "Prices change by the minute. The number of coins stays as it was when you made the request."
            )}
          </li>
          <li>
            {tr(
              "Wait until the coins show up in your own wallet before you hand anything over. A picture of a payment proves nothing."
            )}
          </li>
          <li>{tr("In many countries, being paid in crypto counts as income for your taxes.")}</li>
        </ul>
      </Panel>
      <p>
        <Link href={CHECK_ADDRESS} className={linkClass}>
          {tr("Check an address before you send")}
        </Link>
      </p>
    </div>
  );
}
