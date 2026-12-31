import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { FREE_COIN } from "@/lib/free-coin";
import { FreeCoinsView } from "./view";

export const generateMetadata = publicPage({
  path: FREE_COIN,
  title: "Are these free crypto coins real?",
  description:
    "Coins that showed up in your wallet, a website to claim some, or a prize: see whether it can be real, and what to do.",
});

export default function FreeCoinsPage() {
  return (
    <OpenToAll>
      <FreeCoinsView />
    </OpenToAll>
  );
}
