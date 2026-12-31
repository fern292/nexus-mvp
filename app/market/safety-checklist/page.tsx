import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { SAFETY } from "@/lib/safety-steps";
import { SafetyView } from "./view";

export const generateMetadata = publicPage({
  path: SAFETY,
  title: "Crypto safety checklist",
  description:
    "Are your coins safe? Thirteen simple steps against theft and loss, for coins at an exchange and in a wallet of your own, with how to do each. Tick what you have done.",
});

export default function SafetyPage() {
  return (
    <OpenToAll>
      <SafetyView />
    </OpenToAll>
  );
}
