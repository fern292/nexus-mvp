import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { HOW_MUCH } from "@/lib/how-much";
import { publicPage } from "@/lib/language-server";
import { HowMuchView } from "./view";

export const generateMetadata = publicPage({
  path: HOW_MUCH,
  title: "How much should I put into crypto?",
  description:
    "Answer a few simple questions about your savings and debts, and see an amount you could lose without it hurting you. Nothing you type leaves your browser.",
});

export default async function HowMuchPage() {
  const { code, amount } = await completeMoney({});
  return (
    <OpenToAll>
      <HowMuchView start={{ code, monthly: amount * 20, savings: amount * 200 }} />
    </OpenToAll>
  );
}
