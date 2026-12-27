import type { Metadata } from "next";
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

export async function coinMetadata(props: Props): Promise<Metadata> {
  const id = await readId(props);
  const coin = (await marketCoins()).find((c) => c.id === id || c.contract === id);
  return { title: coin?.name ?? "Coin" };
}
