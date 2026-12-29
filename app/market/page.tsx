import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedMarket } from "@/lib/market";
import { OpenToAll } from "@/components/SignIn";
import { MarketView } from "./view";

export const generateMetadata = publicPage({
  path: "/market",
  title: "Crypto prices: the 1,000 largest coins",
  description:
    "Prices, market caps and charts of the 1,000 largest cryptocurrencies, with top gainers and losers, categories and free price alerts.",
});

export default async function MarketPage() {
  const known = await firstLook([
    {
      key: ["/api/market"],
      read: storedMarket,
      // The list is large, so a recent one isn't loaded twice.
      freshMs: 5 * 60_000,
    },
  ]);
  return (
    <OpenToAll known={known}>
      <MarketView />
    </OpenToAll>
  );
}
