import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { SELL_ALL } from "@/lib/sell-all";
import { SellAllView } from "./view";

export const generateMetadata = publicPage({
  path: SELL_ALL,
  title: "Could I sell all of my coins?",
  description:
    "Compare how much you have of a coin with how much of it is traded in a day. Small coins can be hard to sell without the price falling.",
});

export default async function SellAllPage({
  searchParams,
}: {
  searchParams: Promise<{ coin?: string | string[] }>;
}) {
  const { coin } = await searchParams;
  return (
    <OpenToAll>
      <SellAllView start={typeof coin === "string" && coin ? coin.slice(0, 100) : "bitcoin"} />
    </OpenToAll>
  );
}
