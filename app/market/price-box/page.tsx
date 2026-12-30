import { OpenToAll } from "@/components/SignIn";
import { appUrl } from "@/lib/config";
import { publicPage } from "@/lib/language-server";
import { marketCoins } from "@/lib/market-data";
import { PRICE_BOX } from "@/lib/price-box";
import { PriceBoxView } from "./view";

export const generateMetadata = publicPage({
  path: PRICE_BOX,
  title: "A crypto price box for your website",
  description:
    "Show the price of Bitcoin or any of the 1,000 largest coins on your own website or blog. Free, without scripts or cookies, in four languages and more than seventy currencies.",
});

export default async function PriceBoxPage({
  searchParams,
}: {
  searchParams: Promise<{ coin?: string | string[] }>;
}) {
  const { coin: asked } = await searchParams;
  const listed = (await marketCoins()).filter((c) => c.isTop);
  const coin = listed.find((c) => c.id === asked) ?? listed.find((c) => c.id === "bitcoin");
  const start = coin
    ? { id: coin.id, contract: coin.contract, name: coin.name }
    : { id: "bitcoin", contract: "coingecko:bitcoin", name: "Bitcoin" };
  return (
    <OpenToAll>
      <PriceBoxView start={start} site={appUrl()} />
    </OpenToAll>
  );
}
