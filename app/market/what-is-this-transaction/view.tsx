"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { AddressField, type Remark, Remarks } from "@/components/Remarks";
import { cardClass, linkClass, Notice, Panel, secondaryButton, Skeleton } from "@/components/ui";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { api, errorMessage } from "@/lib/client-api";
import { formatAddress, formatAmount, localDay } from "@/lib/format";
import { every } from "@/lib/in-use";
import type { Tr } from "@/lib/language";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { SCAMMED } from "@/lib/scammed";
import {
  type Change,
  EXAMPLE_LINK,
  explorerOf,
  type LinkReading,
  readTransactionLink,
  type Story,
  storyOf,
  TRANSACTION,
  type TransactionAnswer,
} from "@/lib/transaction";
import { WRONG_ADDRESS } from "@/lib/wrong-address";

const TITLES: Record<Story, string> = {
  failed: "It failed. Nothing was sent",
  waiting: "It is still on its way",
  empty: "Nothing was really sent",
  mined: "New coins for whoever added a block",
  permission: "Someone gave an app permission",
  swap: "Someone swapped one thing for another",
  sent: "Someone sent something",
  received: "Someone collected something",
  others: "Coins moved between others",
  nothing: "No coins were moved",
};

const TEXTS: Record<Story, string> = {
  failed: "The coins stayed where they were. The network keeps the fee also when something fails.",
  waiting:
    "The network has seen it, but hasn't written it down yet. That usually takes from a few seconds to an hour. Nobody can count on it before that.",
  empty:
    "It is an amount of zero, made to look like a payment. Scammers do this so that an address of theirs shows up in your list, and you copy it by mistake.",
  mined: "This is how new coins come into the world. Nobody sent them.",
  permission: "No coins were moved. The app can now take that coin when it is asked to.",
  swap: "They gave one thing and got another in the same moment.",
  sent: "It went through, and nobody can undo it.",
  received: "They got something and gave nothing for it, such as a reward or a withdrawal.",
  others:
    "Whoever paid for it neither gave nor got anything, as with an app that works for others.",
  nothing: "It asked an app to do something, such as a vote or a setting.",
};

/** A name when we know whose it is, and the ends of the address when we don't. */
function whoIs(who: string, { names }: TransactionAnswer, tr: Tr) {
  if (who === "" || who === "old") return tr("an address of the first kind");
  const short = formatAddress(who);
  return names[who] ? `${names[who]} (${short})` : short;
}

function Amount({ change }: { change: Change }) {
  const tr = useTr();
  const { amount, symbol, usd, isKnown, isCollectible } = change;
  const what =
    symbol || tr(isCollectible ? "a collectible without a name" : "a coin without a name");
  return (
    <span>
      <strong className="font-semibold">{`${formatAmount(Math.abs(amount))} ${what}`}</strong>
      {usd !== null && Math.abs(usd) >= 0.01 && (
        <span className="text-mute">{` (${tr.price(Math.abs(usd))})`}</span>
      )}
      {!isKnown && !isCollectible && (
        <span className="text-warn">{` ${tr("not on our list of checked coins")}`}</span>
      )}
    </span>
  );
}

function ChangeList({
  heading,
  changes,
  answer,
  isNamed = true,
}: {
  heading: string;
  changes: Change[];
  answer: TransactionAnswer;
  /** Whether to say who it was, for each of them. */
  isNamed?: boolean;
}) {
  const tr = useTr();
  if (changes.length === 0) return null;
  return (
    <div>
      <h3 className="text-[0.9375rem] font-medium text-mute">{heading}</h3>
      <ul className="space-y-1">
        {changes.map((change) => (
          <li key={`${change.who} ${change.contract} ${change.symbol}`} className="break-words">
            {isNamed && <span title={change.who}>{`${whoIs(change.who, answer, tr)}: `}</span>}
            <Amount change={change} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function writeRemarks(answer: TransactionAnswer, story: Story, tr: Tr): Remark[] {
  const remarks: Remark[] = [];
  const { permission, changes } = answer;
  if (story === "permission" && permission && !permission.isTakenBack) {
    remarks.push({
      tone: "careful",
      title: permission.isUnlimited
        ? tr("It may take all of that coin, without a limit")
        : tr("It may take a certain amount of that coin"),
      text: tr(
        "That is normal for apps you use. If it was your wallet and you don't know the app, take it back."
      ),
    });
  }
  if (changes.some((c) => !c.isKnown && !c.isCollectible)) {
    remarks.push({
      tone: "careful",
      title: tr("Anyone can make a coin with any name"),
      text: tr(
        "One of these isn't on our list of checked coins. It can be a new coin, or a worthless copy of a real one."
      ),
    });
  }
  if (answer.mayHaveChange) {
    remarks.push({
      tone: "careful",
      title: tr("One of these is probably change"),
      text: tr(
        "Bitcoin works like banknotes: whoever pays gets the rest back, often at a new address. Nobody can see from outside which one that is."
      ),
    });
  }
  if (answer.isIncomplete) {
    remarks.push({
      tone: "careful",
      title: tr("Something may be missing"),
      text: tr("We couldn't see whether the network's own coin came back in the same transaction."),
    });
  }
  return remarks;
}

function Answer({ answer, hash }: { answer: TransactionAnswer; hash: string }) {
  const tr = useTr();
  const story = storyOf(answer);
  const { sender, changes, permission, fee, at } = answer;
  const own = changes.filter((c) => c.who === sender);
  const others = changes.filter((c) => c.who !== sender);
  const isSwap = story === "swap" || story === "received";
  const isTakenBack = story === "permission" && permission?.isTakenBack;
  const site = explorerOf(answer.network);
  const facts = [
    sender && [tr("Paid for by"), whoIs(sender, answer, tr)],
    permission && [
      tr(isTakenBack ? "No longer allowed" : "Allowed to take it"),
      `${whoIs(permission.spender, answer, tr)}${permission.symbol && `, ${permission.symbol}`}`,
    ],
    [tr("Network"), answer.networkName],
    at !== null && [
      tr("When"),
      `${tr.day(localDay(new Date(at)))}, ${new Date(at).toLocaleTimeString(tr.locale, { hour: "numeric", minute: "2-digit" })}`,
    ],
    fee && [
      tr("Fee"),
      `${formatAmount(fee.amount)} ${fee.symbol}${
        fee.usd === null
          ? ""
          : fee.usd < 0.01
            ? ` (${tr("less than a cent")})`
            : ` (${tr.price(fee.usd)})`
      }`,
    ],
  ].filter((f): f is string[] => Boolean(f));
  const remarks = writeRemarks(answer, story, tr);
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold">
          {tr(isTakenBack ? "Someone took a permission back" : TITLES[story])}
        </h2>
        <p className="mt-1 max-w-prose text-soft">
          {tr(
            isTakenBack
              ? "No coins were moved. That app can no longer take the coin."
              : TEXTS[story]
          )}
        </p>
      </div>
      <ChangeList
        heading={tr("They gave")}
        changes={own.filter((c) => c.amount < 0)}
        answer={answer}
        isNamed={false}
      />
      <ChangeList
        heading={tr("They got")}
        changes={own.filter((c) => c.amount > 0)}
        answer={answer}
        isNamed={false}
      />
      {!isSwap && (
        <>
          {story === "others" && (
            <ChangeList
              heading={tr("Who gave")}
              changes={others.filter((c) => c.amount < 0)}
              answer={answer}
            />
          )}
          <ChangeList
            heading={tr("Who got it")}
            changes={others.filter((c) => c.amount > 0)}
            answer={answer}
          />
          {answer.more > 0 && (
            <p className="text-mute">{tr("And {0} smaller ones", answer.more)}</p>
          )}
        </>
      )}
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt className="text-[0.9375rem] font-medium text-mute">{name}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {changes.some((c) => c.usd !== null) && at !== null && (
        <p className="text-sm text-mute">
          {tr("The amounts in money are what it was worth on that day.")}
        </p>
      )}
      {remarks.length > 0 && <Remarks remarks={remarks} />}
      <p className="flex flex-wrap gap-x-6">
        <OutsideLink href={`https://${site}/tx/${hash}`}>
          {tr("See every detail on {0}", site)}
        </OutsideLink>
        {story === "permission" && !isTakenBack && (
          <Link href={ALL_PERMISSIONS} className={`${linkClass} py-1`}>
            {tr("Which apps can still move my coins?")}
          </Link>
        )}
      </p>
    </div>
  );
}

function remarkOn(reading: Exclude<LinkReading, { state: "read" }>, tr: Tr): Remark {
  switch (reading.state) {
    case "secret":
      return {
        tone: "stop",
        title: tr("That looks like a private key or a recovery phrase"),
        text: tr(
          "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone."
        ),
      };
    case "bare":
      return {
        tone: "careful",
        title: tr("Please paste the whole link"),
        text: tr(
          "The number of a transaction looks just like a private key, which you should never paste anywhere. So we took it out of the field, and only read links, such as https://etherscan.io/tx/…"
        ),
      };
    case "other":
      return {
        tone: "careful",
        title: tr("That link isn't about a transaction"),
        text: tr(
          "It may be about an address, a coin or a block. Click on the transaction there, and copy that link."
        ),
      };
    case "test":
      return {
        tone: "careful",
        title: tr("That is on a test network"),
        text: tr("Coins there are only for trying things out, and worth nothing."),
      };
    default:
      return {
        tone: "careful",
        title: tr("We can't read that link"),
        text: tr(
          "We know the usual websites, such as Etherscan, mempool.space and Solscan. Your wallet or exchange shows a link to one of them next to each payment."
        ),
      };
  }
}

/** What a transaction did, in plain words. */
export function TransactionView() {
  const tr = useTr();
  const [text, setText] = useState("");
  const [warning, setWarning] = useState<"secret" | "bare" | null>(null);
  const reading: LinkReading | null = warning ? { state: warning } : readTransactionLink(text);
  const link = reading?.state === "read" ? reading.link : null;
  const path = `/api/market/transaction?network=${link?.network}&hash=${link?.hash}`;
  const { data, error, isFetching, refetch } = useQuery({
    enabled: link !== null,
    queryKey: [path],
    queryFn: () => api<{ data: TransactionAnswer }>(path),
    // What is written down never changes, and what the network doesn't know it says right away.
    retry: false,
    staleTime: Infinity,
    refetchInterval: (query) =>
      query.state.data?.data.state === "waiting" ? every(30_000)() : false,
  });
  return (
    <MarketPage
      path={TRANSACTION}
      title={tr("What is this transaction?")}
      subtitle={tr("Paste a link, and read in plain words who sent what, and what it cost")}
      more={[
        { href: WRONG_ADDRESS, label: tr("I sent coins to the wrong place") },
        { href: SCAMMED, label: tr("I was scammed, what now?") },
        { href: CHECK_ADDRESS, label: tr("Check an address before you send") },
      ]}
    >
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <AddressField
          label={tr("Link to the transaction")}
          hint="https://etherscan.io/tx/…"
          value={text}
          onChange={(typed) => {
            const state = readTransactionLink(typed)?.state;
            const isRisky = state === "secret" || state === "bare";
            // It goes as soon as it is seen, so that nobody else sees it on the screen.
            setWarning(isRisky ? state : null);
            setText(isRisky ? "" : typed);
          }}
        />
        {!text && !warning && (
          <button onClick={() => setText(EXAMPLE_LINK)} className={secondaryButton}>
            {tr("Show me an example: two pizzas for 10,000 bitcoins")}
          </button>
        )}
        <p className="text-sm text-mute">
          {tr("We only ask the network about this transaction, and don't save what you look up.")}
        </p>
      </section>
      <div aria-live="polite">
        {reading && (
          <section aria-label={tr("The answer")} className={`${cardClass} p-5 sm:p-6`}>
            {reading.state !== "read" ? (
              <Remarks remarks={[remarkOn(reading, tr)]} />
            ) : data ? (
              <Answer answer={data.data} hash={reading.link.hash} />
            ) : error && !isFetching ? (
              <div className="space-y-4">
                <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
                <button onClick={() => void refetch()} className={secondaryButton}>
                  {tr("Try again")}
                </button>
              </div>
            ) : (
              <>
                <p className="sr-only">{tr("Asking the network…")}</p>
                <Skeleton className="h-32 w-full" />
              </>
            )}
          </section>
        )}
      </div>
      <Panel title={tr("Where do I find the link?")}>
        <p className="max-w-prose text-soft">
          {tr(
            "Open the payment in your wallet or at your exchange, and look for “View on explorer”, “Transaction ID” or “TxID”. Tap it, and copy the address of the page that opens. We read Bitcoin, Solana, Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche."
          )}
        </p>
      </Panel>
    </MarketPage>
  );
}
