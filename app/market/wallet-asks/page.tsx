import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { WALLET_ASKS } from "@/lib/wallet-asks";
import { WalletAsksView } from "./view";

export const generateMetadata = publicPage({
  path: WALLET_ASKS,
  title: "What does this wallet message mean?",
  description:
    "Connect, Sign, Approve or Permit: pick what your crypto wallet shows, and read what it means, when to say yes and when to say no.",
});

export default function WalletAsksPage() {
  return (
    <OpenToAll>
      <WalletAsksView />
    </OpenToAll>
  );
}
