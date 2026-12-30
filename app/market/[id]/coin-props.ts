import type { Metadata } from "next";
import { describePage, getLanguage, getTr } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";

export type Props = { params: Promise<{ id: string }> };

/** The page gets the name as the browser wrote it, with a colon as %3A. */
export async function readId({ params }: Props) {
  const { id } = await params;
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

async function readCoin(props: Props) {
  const id = await readId(props);
  return (await marketCoins()).find((c) => c.id === id || c.contract === id);
}

/** For a coin's page in someone's own portfolio, which search engines have no use for. */
export async function ownCoinMetadata(props: Props): Promise<Metadata> {
  return { title: (await readCoin(props))?.name ?? "Coin" };
}

/** For its page in the market. One that isn't on the list is only there for whoever added it. */
export async function coinMetadata(props: Props): Promise<Metadata> {
  const coin = await readCoin(props);
  if (!coin?.isTop) return { title: coin?.name ?? "Coin" };
  const tr = await getTr();
  const symbol = coin.symbol.toUpperCase();
  return describePage({
    // A coin can also be reached by its contract address.
    path: `/market/${encodeURIComponent(coin.id)}`,
    picture: `/api/market/coins/${encodeURIComponent(coin.id)}/preview?lang=${await getLanguage()}`,
    title: tr("{0} ({1}) price and chart", coin.name, symbol),
    description: tr(
      "What {0} ({1}) costs today, with its chart, market cap, supply, highest price ever and a check for warning signs. Set a free price alert.",
      coin.name,
      symbol
    ),
  });
}
