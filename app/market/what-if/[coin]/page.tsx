import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDay, formatUsd } from "@/lib/format";
import { coinQuestion, questionPath, readQuestion } from "@/lib/had-bought";
import { describePage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { readCoinName } from "@/lib/page-coin";
import { HadBoughtPage, type Query, utcToday } from "../what-if-page";

interface Props {
  params: Promise<{ coin: string }>;
  searchParams: Promise<Query>;
}

const readCoin = async ({ params }: Props) => readCoinName((await params).coin);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const key = await readCoin(props);
  const tr = await getTr();
  const coin = (await marketCoins()).find((c) => c.id === key || c.contract === key);
  // One that isn't on the list is only there for whoever added it.
  if (!coin?.isTop) return { title: tr("What if I had bought crypto?") };
  const { amount, code, day } = readQuestion(await props.searchParams, utcToday());
  const about = describePage({
    path: coinQuestion(coin.id),
    title:
      amount && code && day
        ? tr(
            "What if you had bought {0} of {1} on {2}?",
            formatUsd(amount, { code, perUsd: 1 }),
            coin.name,
            formatDay(day, tr.locale)
          )
        : tr("What if I had bought {0}?", coin.name),
    description: tr(
      "Pick an amount and a day, and see what {0} bought back then would be worth now.",
      coin.name
    ),
  });
  if (!amount || !code || !day) return about;
  // A shared link leads back to the same question. Search engines keep one page for each coin.
  const url = questionPath({ coin: coin.id, amount, code, day });
  return { ...about, openGraph: { ...about.openGraph, url } };
}

export default async function CoinWhatIfPage(props: Props) {
  const coin = await readCoin(props);
  if (!coin) notFound();
  return <HadBoughtPage coin={coin} query={await props.searchParams} />;
}
