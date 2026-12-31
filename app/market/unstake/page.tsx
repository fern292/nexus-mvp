import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { UNSTAKE } from "@/lib/unstake";
import { UnstakeView } from "./view";

export const generateMetadata = publicPage({
  path: UNSTAKE,
  title: "How long does unstaking take?",
  description:
    "How long you wait to get staked coins back: Ethereum, Solana, Cardano, Polkadot, Cosmos, Avalanche, BNB and more, and what can go wrong.",
});

export default function UnstakePage() {
  return (
    <OpenToAll>
      <UnstakeView />
    </OpenToAll>
  );
}
