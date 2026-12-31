"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { CoinField, NumberField } from "@/components/AskFields";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Notice, Panel, Skeleton } from "@/components/ui";
import type { HeldCost } from "@/lib/buy-more";
import { errorMessage, type MarketCoin, useApi } from "@/lib/client-api";
import { isAmount } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";
import { couldSell, type Ease, sellAllPath } from "@/lib/sell-all";
import { alivePath } from "@/lib/still-alive";
import { readNumber } from "@/lib/typed-number";
import { coinPath, useCoin } from "@/lib/use-market";

const LOOKS: Record<Ease, { tone: Remark["tone"]; title: string; text: string }> = {
  easy: {
    tone: "good",
    title: "Yes, easily",
    text: "So much of it is traded that nobody would notice.",
  },
  parts: {
    tone: "good",
    title: "Yes, but better in a few parts",
    text: "All at once, you would likely get a little less than the price shown.",
  },
  slow: {
    tone: "careful",
    title: "Only slowly",
    text: "All at once, you would push the price down, and get clearly less than it says.",
  },
  hard: {
    tone: "stop",
    title: "Hardly",
    text: "There may not be enough buyers. What your coins are worth on paper isn't what you would get.",
  },
  unknown: {
    tone: "careful",
    title: "Nobody knows",
    text: "The price of this coin or how much of it is traded isn't known, which is a warning sign by itself.",
  },
};

/** A share in percent, such as 0.0012% or 340%. */
function formatShare(share: number) {
  const percent = share * 100;
  const rounded = percent >= 10 ? Math.round(percent) : Number(percent.toPrecision(2));
  return rounded < 0.0001
    ? "< 0.0001%"
    : `${rounded.toLocaleString("en-US", { maximumFractionDigits: 4 })}%`;
}

function Answer({ coin, amount }: { coin: MarketCoin; amount: number }) {
  const tr = useTr();
  const { ease, share, days } = couldSell(amount, coin.price, coin.volume24h);
  const { tone, title, text } = LOOKS[ease];
  const facts = [
    [tr("Yours are worth"), tr.usd(coin.price && amount * coin.price)],
    [tr("Traded in a day"), tr.usdShort(coin.volume24h)],
    [tr("Yours are that much of it"), share === null ? "—" : formatShare(share)],
    [
      tr("To sell without being noticed"),
      days === null
        ? "—"
        : days === 1
          ? tr("One day")
          : days > 3650
            ? tr("More than 10 years")
            : tr("{0} days", days.toLocaleString("en-US")),
    ],
  ];
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[{ tone, title: tr(title), text: tr(text) }]} />
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** What someone has themselves, the hardest to sell first. */
function OwnCoins({ onPick }: { onPick: (held: HeldCost) => void }) {
  const tr = useTr();
  const held = useApi<{ data: HeldCost[] }>("/api/buy-more").data?.data;
  const market = useApi<{ data: MarketCoin[] }>("/api/market").data?.data;
  if (!held?.length || !market) return null;
  const traded = new Map(market.map((c) => [c.contract, c.volume24h]));
  // The list has the thousand largest. The others are looked up when someone picks them.
  const rows = held
    .map((own) => {
      const isListed = traded.has(own.coin.contract);
      const day = traded.get(own.coin.contract) ?? null;
      return { own, answer: isListed ? couldSell(own.amount, own.priceUsd, day) : null };
    })
    .sort((a, b) => (b.answer?.share ?? -1) - (a.answer?.share ?? -1));
  return (
    <Panel title={tr("Your coins")}>
      <ul className="divide-y divide-line">
        {rows.map(({ own, answer }) => (
          <li key={own.coin.contract}>
            <button
              onClick={() => onPick(own)}
              className="flex w-full items-center gap-3 rounded py-3 text-left hover:underline"
            >
              <TokenMark
                contract={own.coin.contract}
                coinId={own.coin.id ?? undefined}
                className="h-7 w-7"
              />
              <span className="min-w-0 flex-1 break-words font-medium">{own.coin.name}</span>
              {answer && (
                <span className="text-right text-[0.9375rem] text-soft">
                  {tr(LOOKS[answer.ease].title)}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** How much someone has of a coin, next to how much of it is traded. The amount stays here. */
export function SellAllView({ start }: { start: string }) {
  const tr = useTr();
  const isSignedIn = useSession().status === "authenticated";
  const [key, setKey] = useState(start);
  const [typed, setTyped] = useState({ text: "1", isOwn: false });
  const { data, error } = useCoin(key);
  const coin = data?.data.coin;
  // What they own is covered here too.
  const text = typed.isOwn && tr.isHidden ? "" : typed.text;
  const amount = readNumber(text);

  const pick = (next: string) => {
    setKey(next);
    // Only the coin, as the amount is nobody's business.
    window.history.replaceState(null, "", sellAllPath(next));
  };

  return (
    <MarketPage
      path={sellAllPath(key)}
      title={tr("Could I sell all of it?")}
      subtitle={tr("Small coins can be hard to sell, whatever the price says")}
      more={[
        { href: alivePath(key), label: tr("Is this coin still alive?") },
        ...(coin ? [{ href: coinPath(coin), label: tr("More about {0}", coin.name) }] : []),
      ]}
    >
      <section
        aria-label={tr("Your question")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6`}
      >
        <CoinField
          coin={coin}
          onPick={(next) => {
            pick(next);
            // The amount belonged to the coin before.
            if (typed.isOwn) setTyped({ text: "", isOwn: false });
          }}
        />
        <NumberField
          label={tr("How many you have")}
          text={text}
          isRight={text === "" || isAmount(amount)}
          onType={(text) => setTyped({ text, isOwn: false })}
        />
      </section>
      {error && !coin ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !coin ? (
        <Skeleton className="h-52" />
      ) : isAmount(amount) ? (
        <Answer coin={coin} amount={amount} />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("Enter how many you have, and the answer appears here.")}
        </p>
      )}
      {isSignedIn && !tr.isHidden && (
        <OwnCoins
          onPick={(own) => {
            pick(own.coin.id ?? own.coin.contract);
            setTyped({ text: plainNumber(own.amount), isOwn: true });
          }}
        />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "This is a rule of thumb: selling up to 1% of what is traded in a day usually doesn't move the price."
            )}
          </li>
          <li>
            {tr(
              "Some exchanges report more trading than there is, so for small coins it can be harder than it looks."
            )}
          </li>
          <li>
            {tr(
              "It counts all exchanges together. On yours alone there may be far fewer buyers, so try a small part first."
            )}
          </li>
          <li>
            {tr(
              "On bad days, everyone wants to sell at once, and buyers disappear just when you need them."
            )}
          </li>
        </ul>
      </Panel>
    </MarketPage>
  );
}
