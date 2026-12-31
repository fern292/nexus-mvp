import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { CHANGE_NETWORK } from "@/lib/change-network";
import { ChangeNetworkView } from "./view";

export const generateMetadata = publicPage({
  path: CHANGE_NETWORK,
  title: "How to move crypto to another network",
  description:
    "From Ethereum to Base, Arbitrum or Solana and back: the safe way for each case, how long it takes, and the traps to avoid.",
});

export default function ChangeNetworkPage() {
  return (
    <OpenToAll>
      <ChangeNetworkView />
    </OpenToAll>
  );
}
