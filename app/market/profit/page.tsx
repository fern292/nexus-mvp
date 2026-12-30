import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { publicPage } from "@/lib/language-server";
import { PROFIT, readProfit, USUAL_FEE } from "@/lib/profit";
import { ProfitView } from "./view";

export const generateMetadata = publicPage({
  path: PROFIT,
  title: "Crypto profit calculator",
  description:
    "Work out what you would gain or lose when you sell a coin, with the fees of your platform, and the price at which you get your money back. In more than seventy currencies.",
});

export default async function ProfitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const asked = readProfit(await searchParams);
  const money = await completeMoney(asked);
  // Without a price it starts with an example, in round numbers of that currency.
  const buy = asked.buy ?? money.amount;
  return (
    <OpenToAll>
      <ProfitView
        start={{
          ...money,
          buy,
          sell: asked.sell ?? Number((buy * 1.2).toPrecision(12)),
          buyFee: asked.buyFee ?? USUAL_FEE,
          sellFee: asked.sellFee ?? USUAL_FEE,
        }}
      />
    </OpenToAll>
  );
}
