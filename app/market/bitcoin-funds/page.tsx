import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { FUNDS_PAGE } from "@/lib/funds";
import { publicPage } from "@/lib/language-server";
import { FundsView } from "./view";

export const generateMetadata = publicPage({
  path: FUNDS_PAGE,
  title: "A Bitcoin fund or the coin itself?",
  description:
    "What Bitcoin funds at banks and brokers, such as IBIT and FBTC, cost each year, next to buying and keeping the coin yourself.",
});

export default async function FundsRoute() {
  const { code, amount } = await completeMoney({});
  return (
    <OpenToAll>
      <FundsView start={{ code, amount: amount * 10 }} />
    </OpenToAll>
  );
}
