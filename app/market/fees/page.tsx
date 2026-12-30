import { OpenToAll } from "@/components/SignIn";
import { NETWORK_FEES } from "@/lib/fee-list";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedFees } from "@/lib/network-fees";
import { FeesView } from "./view";

export const generateMetadata = publicPage({
  path: NETWORK_FEES,
  title: "Network fees right now: Bitcoin, Ethereum, Solana and more",
  description:
    "What it costs to send a coin or a stablecoin right now on Bitcoin, Ethereum, Solana, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche, side by side.",
});

export default async function NetworkFeesPage() {
  const known = await firstLook([{ key: ["/api/market/fees"], read: storedFees }]);
  return (
    <OpenToAll known={known}>
      <FeesView />
    </OpenToAll>
  );
}
