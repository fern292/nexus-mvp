import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { WHICH_WALLET } from "@/lib/which-wallet";
import { WhichWalletView } from "./view";

export const generateMetadata = publicPage({
  path: WHICH_WALLET,
  title: "Which crypto wallet suits me?",
  description:
    "Answer four short questions, and see whether an app, a hardware wallet or an exchange fits you best, with the makers' real addresses.",
});

export default function WhichWalletPage() {
  return (
    <OpenToAll>
      <WhichWalletView />
    </OpenToAll>
  );
}
