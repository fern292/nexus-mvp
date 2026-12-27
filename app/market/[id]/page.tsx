import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { marketCoins } from "@/lib/market-data";
import { CoinView } from "./view";

type Props = { params: Promise<{ id: string }> };

/** The page gets the name as the browser wrote it, with a colon as %3A. */
async function readId({ params }: Props) {
  const { id } = await params;
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const id = await readId(props);
  const coin = (await marketCoins()).find((c) => c.id === id || c.contract === id);
  return { title: coin?.name ?? "Coin" };
}

export default async function CoinPage(props: Props) {
  return (
    <RequireSession>
      <CoinView id={await readId(props)} />
    </RequireSession>
  );
}
