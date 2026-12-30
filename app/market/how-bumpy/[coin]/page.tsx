import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bumpyPath } from "@/lib/bumps";
import { describePage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { readCoinName } from "@/lib/page-coin";
import { BumpyPage } from "../bumpy-page";

type Props = { params: Promise<{ coin: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = readCoinName((await params).coin);
  const tr = await getTr();
  const coin = (await marketCoins()).find((c) => c.id === key || c.contract === key);
  // One that isn't on the list is only there for whoever added it.
  if (!coin?.isTop) return { title: tr("How bumpy is a coin?") };
  return describePage({
    path: bumpyPath(coin.id),
    title: tr("How bumpy is {0}?", coin.name),
    description: tr(
      "The best and worst day of {0} in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.",
      coin.name
    ),
  });
}

export default async function CoinBumpyPage({ params }: Props) {
  const coin = readCoinName((await params).coin);
  if (!coin) notFound();
  return <BumpyPage coin={coin} />;
}
