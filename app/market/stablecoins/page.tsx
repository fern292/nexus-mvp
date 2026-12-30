import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { STABLECOINS } from "@/lib/stable-list";
import { storedStablecoins } from "@/lib/stablecoins";
import { StablecoinsView } from "./view";

export const generateMetadata = publicPage({
  path: STABLECOINS,
  title: "Stablecoin check: which ones are at $1 right now?",
  description:
    "Whether USDT, USDC, DAI and the other dollar stablecoins are worth a dollar right now, which ones have drifted away, and how low each went this week.",
});

export default async function StablecoinsPage() {
  const known = await firstLook([{ key: ["/api/market/stablecoins"], read: storedStablecoins }]);
  return (
    <OpenToAll known={known}>
      <StablecoinsView />
    </OpenToAll>
  );
}
