import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readRegularly, regularPath, regularQuestion } from "@/lib/buying-regularly";
import { formatUsd } from "@/lib/format";
import { describePage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { readCoinName } from "@/lib/page-coin";
import { type Query, RegularPage } from "../regular-page";
import { askedOf, askedWith } from "../titles";

interface Props {
  params: Promise<{ coin: string }>;
  searchParams: Promise<Query>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const key = readCoinName((await params).coin);
  const tr = await getTr();
  const coin = (await marketCoins()).find((c) => c.id === key || c.contract === key);
  // One that isn't on the list is only there for whoever added it.
  if (!coin?.isTop) return { title: tr("What if I had bought crypto every month?") };
  const { amount, code, every = "month", years = 5 } = readRegularly(await searchParams);
  const about = describePage({
    path: regularQuestion(coin.id),
    title:
      amount && code
        ? askedWith(tr, formatUsd(amount, { code, perUsd: 1 }), coin.name, every)
        : askedOf(tr, coin.name, every),
    description: tr(
      "See what buying {0} for the same amount every week or month would have made, and whether buying all at once did better.",
      coin.name
    ),
  });
  if (!amount || !code) return about;
  // A shared link leads back to the same question. Search engines keep one page for each coin.
  const url = regularPath({ coin: coin.id, amount, code, every, years });
  return { ...about, openGraph: { ...about.openGraph, url } };
}

export default async function CoinRegularPage({ params, searchParams }: Props) {
  const coin = readCoinName((await params).coin);
  if (!coin) notFound();
  return <RegularPage coin={coin} query={await searchParams} />;
}
