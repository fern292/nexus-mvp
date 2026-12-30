import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pairPath, readPair } from "@/lib/convert";
import { describePage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { ConvertPage } from "../convert-page";

type Props = { params: Promise<{ pair: string }> };

/** The page gets it as the browser wrote it, with a colon as %3A. */
async function read({ params }: Props) {
  const { pair } = await params;
  try {
    return readPair(decodeURIComponent(pair));
  } catch {
    return null;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const pair = await read(props);
  if (!pair) return {};
  const tr = await getTr();
  const coin = (await marketCoins()).find((c) => c.id === pair.coin || c.contract === pair.coin);
  // One that isn't on the list is only there for whoever added it.
  if (!coin?.isTop) return { title: tr("Crypto converter") };
  const symbol = coin.symbol.toUpperCase();
  return describePage({
    path: pairPath(coin.id, pair.code),
    title: tr("{0} ({1}) to {2} converter", coin.name, symbol, pair.code),
    description: tr(
      "What any amount of {0} ({1}) is worth in {2} right now, and how much {0} your {2} buys.",
      coin.name,
      symbol,
      pair.code
    ),
  });
}

export default async function PairPage(props: Props) {
  const pair = await read(props);
  if (!pair) notFound();
  return <ConvertPage {...pair} />;
}
