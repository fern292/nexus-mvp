import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { BANKRUPT } from "@/lib/exchange-bankrupt";
import { BankruptView } from "./view";

export const generateMetadata = publicPage({
  path: BANKRUPT,
  title: "My exchange went bankrupt",
  description: "How to claim your money, what came back in other cases, and which scams follow.",
});

export default function BankruptPage() {
  return (
    <OpenToAll>
      <BankruptView />
    </OpenToAll>
  );
}
