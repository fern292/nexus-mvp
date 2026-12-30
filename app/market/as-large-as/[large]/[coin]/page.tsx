import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { largeAsPath } from "@/lib/as-large-as";
import { describePage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { readCoinName } from "@/lib/page-coin";
import { LargeAsPage } from "../../large-page";

interface Props {
  params: Promise<{ large: string; coin: string }>;
}

async function readKeys({ params }: Props) {
  const asked = await params;
  const [coin, large] = [readCoinName(asked.coin), readCoinName(asked.large)];
  return coin && large && coin !== large ? { coin, large } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const keys = await readKeys(props);
  const tr = await getTr();
  const coins = await marketCoins();
  const find = (key?: string) => coins.find((c) => c.id === key || c.contract === key);
  const [coin, large] = [find(keys?.coin), find(keys?.large)];
  // One that isn't on the list is only there for whoever added it.
  if (!coin?.isTop || !large?.isTop)
    return { title: tr("What if a coin was as large as Bitcoin?") };
  return describePage({
    path: largeAsPath(coin.id, large.id),
    title: tr("What if {0} was as large as {1}?", coin.name, large.name),
    description: tr(
      "See what one {0} would cost if all of them together were worth as much as {1}.",
      coin.name,
      large.name
    ),
  });
}

export default async function CoinAsLargeAsPage(props: Props) {
  const keys = await readKeys(props);
  if (!keys) notFound();
  return <LargeAsPage {...keys} />;
}
