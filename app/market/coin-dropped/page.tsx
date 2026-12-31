import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { CoinDroppedView } from "./view";

export const generateMetadata = publicPage({
  path: COIN_DROPPED,
  title: "My exchange is delisting my coin",
  description:
    "What to do when an exchange drops your coin, closes or stops withdrawals: the steps for each case, and how much time you have.",
});

export default function CoinDroppedPage() {
  return (
    <OpenToAll>
      <CoinDroppedView />
    </OpenToAll>
  );
}
