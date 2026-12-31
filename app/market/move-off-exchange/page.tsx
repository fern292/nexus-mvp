import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { MoveOffView } from "./view";

export const generateMetadata = publicPage({
  path: MOVE_OFF,
  title: "How to move crypto off an exchange",
  description:
    "Step by step from Coinbase, Binance, Kraken or another exchange to your own wallet, starting with a small test amount so that nothing gets lost.",
});

export default function MoveOffPage() {
  return (
    <OpenToAll>
      <MoveOffView />
    </OpenToAll>
  );
}
