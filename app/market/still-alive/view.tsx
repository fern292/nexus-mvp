"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CoinField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Notice, Panel, Skeleton } from "@/components/ui";
import { api, errorMessage, type MarketCoin } from "@/lib/client-api";
import type { CoinDetails } from "@/lib/coin-details";
import { sellAllPath } from "@/lib/sell-all";
import {
  alivePath,
  type AliveSign,
  fallOf,
  readSigns,
  type Verdict,
  verdictOf,
} from "@/lib/still-alive";
import { coinPath, useCoin } from "@/lib/use-market";

const VERDICTS: Record<Verdict, { title: string; text: string }> = {
  alive: {
    title: "It looks alive",
    text: "People trade it, and there is little that speaks against it. That doesn't make it a good buy.",
  },
  doubtful: {
    title: "There are warning signs",
    text: "One of them alone means little. Together, they are a reason to look closer before you buy more.",
  },
  dead: {
    title: "Almost nobody trades it",
    text: "It may have been given up. Even if it hasn't, it will be hard to find someone who buys yours.",
  },
  unknown: {
    title: "Too little is known about it",
    text: "Nobody reports how much of it is traded, which is a warning sign by itself.",
  },
};

/** The places where it shows whether anyone still works on it. */
const WHERE_TO_LOOK = ["Website", "Source code", "X", "Reddit", "Telegram"];

type Texts = ReturnType<typeof useTr>;

function sayFallen(
  coin: MarketCoin,
  details: CoinDetails,
  tr: Texts
): Pick<Remark, "title" | "text"> {
  const percent = Math.floor((fallOf(coin.price, details.high) ?? 0) * 1000) / 10;
  return {
    title: tr("{0}% below its record", percent),
    text: tr(
      "The record was {0} on {1}. Many coins that fall by more than 90% never get back there.",
      tr.price(details.high!.price),
      tr.day(details.high!.at.slice(0, 10))
    ),
  };
}

function saySign(
  sign: AliveSign,
  coin: MarketCoin,
  details: CoinDetails | null,
  tr: Texts
): Remark {
  const isGood = sign.tone === "good";
  switch (sign.id) {
    case "traded":
      return {
        tone: sign.tone,
        title: tr("{0} traded in a day", tr.usdShort(coin.volume24h)),
        text: isGood
          ? tr("There are buyers and sellers.")
          : tr("That is very little for all exchanges in the world together."),
      };
    case "size":
      return {
        tone: sign.tone,
        title: tr("All of them are worth {0}", tr.usdShort(coin.marketCap)),
        text: isGood
          ? undefined
          : tr("With a coin this small, a few people can move the price as they like."),
      };
    case "fallen":
      return { tone: sign.tone, ...sayFallen(coin, details!, tr) };
    case "website":
      return {
        tone: sign.tone,
        title: isGood ? tr("It has a website") : tr("No website is known"),
        text: isGood ? tr("Look there for news from the last few months.") : undefined,
      };
    case "code":
      return {
        tone: sign.tone,
        title: isGood ? tr("Its code is public") : tr("No public code is known"),
        text: isGood
          ? tr("There you can see when someone last worked on it.")
          : tr("So nobody outside can see whether anyone still works on it."),
      };
  }
}

function LookYourself({ details }: { details: CoinDetails }) {
  const tr = useTr();
  const links = details.links.filter((l) => WHERE_TO_LOOK.includes(l.label));
  if (links.length === 0) return null;
  return (
    <Panel title={tr("Look for yourself")}>
      <p className="max-w-prose text-[0.9375rem] text-soft">
        {tr(
          "Is there anything new from the last three months? If the last news is from years ago, the people behind it have most likely left."
        )}
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-6">
        {links.map(({ label, url }) => (
          <li key={url}>
            <OutsideLink href={url}>{tr.any(label)}</OutsideLink>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Whether anyone still trades a coin and works on it. */
export function StillAliveView({ start }: { start: string }) {
  const tr = useTr();
  const [key, setKey] = useState(start);
  const { data, error } = useCoin(key);
  const more = useQuery({
    queryKey: [`/api/market/coins/${encodeURIComponent(key)}`, "details"],
    queryFn: () =>
      api<{ data: CoinDetails | null }>(`/api/market/coins/${encodeURIComponent(key)}/details`),
  });
  const coin = data?.data.coin;
  const details = more.data?.data ?? null;
  const signs = coin && !more.isPending ? readSigns(coin, details) : null;
  const verdict = signs && VERDICTS[verdictOf(signs)];

  return (
    <MarketPage
      path={alivePath(key)}
      title={tr("Is this coin still alive?")}
      subtitle={tr("Signs that a coin was given up by its makers and buyers")}
      more={[
        { href: sellAllPath(key), label: tr("Could I sell all of it?") },
        ...(coin ? [{ href: coinPath(coin), label: tr("More about {0}", coin.name) }] : []),
      ]}
    >
      <section aria-label={tr("Your question")} className={`${cardClass} p-5 sm:p-6`}>
        <div className="max-w-sm">
          <CoinField
            coin={coin}
            onPick={(next) => {
              setKey(next);
              window.history.replaceState(null, "", alivePath(next));
            }}
          />
        </div>
      </section>
      {error && !coin ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !coin || !signs || !verdict ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} space-y-6 p-5 sm:p-6`}
          >
            <div>
              <h2 className="text-2xl font-semibold">{tr(verdict.title)}</h2>
              <p className="mt-1 max-w-prose text-soft">{tr(verdict.text)}</p>
            </div>
            <Remarks remarks={signs.map((sign) => saySign(sign, coin, details, tr))} />
          </section>
          {details && <LookYourself details={details} />}
        </>
      )}
    </MarketPage>
  );
}
