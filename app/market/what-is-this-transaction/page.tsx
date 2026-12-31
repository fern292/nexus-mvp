import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { TRANSACTION } from "@/lib/transaction";
import { TransactionView } from "./view";

export const generateMetadata = publicPage({
  path: TRANSACTION,
  title: "What is this crypto transaction?",
  description:
    "Paste a link from Etherscan, mempool.space, Solscan or another explorer, and read in plain words who sent what to whom, what it cost and whether it went through.",
});

export default function TransactionPage() {
  return (
    <OpenToAll>
      <TransactionView />
    </OpenToAll>
  );
}
