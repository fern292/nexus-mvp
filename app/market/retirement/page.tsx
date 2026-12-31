import { OpenToAll } from "@/components/SignIn";
import { RETIREMENT } from "@/lib/retirement";
import { publicPage } from "@/lib/language-server";
import { RetirementView } from "./view";

export const generateMetadata = publicPage({
  path: RETIREMENT,
  title: "Crypto in a retirement account: is it worth it?",
  description:
    "Compare coins of your own, a Bitcoin fund and real coins in a US retirement account, with their fees, taxes and rules.",
});

export default function RetirementPage() {
  return (
    <OpenToAll>
      <RetirementView />
    </OpenToAll>
  );
}
