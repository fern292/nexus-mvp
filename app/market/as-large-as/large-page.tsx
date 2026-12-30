import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { storedCoin } from "@/lib/market";
import { marketCoins } from "@/lib/market-data";
import { LargeAsView } from "./view";

const SHOWN = 8;

/** One coin at the size of another, with the first answer already in what the server sends. */
export async function LargeAsPage({ coin, large }: { coin: string; large: string }) {
  const [known, coins] = await Promise.all([
    firstLook(
      [coin, large].map((key) => ({
        key: ["/api/market/coins", key],
        read: () => storedCoin(key),
      }))
    ),
    marketCoins(),
  ]);
  const largest = coins
    .filter((c) => c.isTop && c.rank !== null && c.marketCap !== null)
    .sort((a, b) => a.rank! - b.rank!)
    .slice(0, SHOWN)
    .map(({ id, contract, name, marketCap }) => ({ id, contract, name, marketCap }));
  return (
    <OpenToAll known={known}>
      <LargeAsView key={`${coin} ${large}`} start={{ coin, large }} largest={largest} />
    </OpenToAll>
  );
}
