import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { publicPage } from "@/lib/language-server";
import { ExchangeFeesView } from "./view";

export const generateMetadata = publicPage({
  path: EXCHANGE_FEES,
  title: "What will my exchange charge me?",
  description:
    "Compare what Coinbase, Kraken, Binance and other crypto exchanges keep of the same purchase, and see how to pay less.",
});

export default async function ExchangeFeesPage() {
  const { code, amount } = await completeMoney({});
  return (
    <OpenToAll>
      <ExchangeFeesView start={{ code, amount: amount * 10 }} />
    </OpenToAll>
  );
}
