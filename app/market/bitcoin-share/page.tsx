import { OpenToAll } from "@/components/SignIn";
import { BITCOIN_SHARE } from "@/lib/bitcoin-share";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedShare } from "@/lib/read-bitcoin-share";
import { BitcoinShareView } from "./view";

export const generateMetadata = publicPage({
  path: BITCOIN_SHARE,
  title: "Is money moving to smaller coins?",
  description:
    "Bitcoin's share of the crypto market over the last year, also called Bitcoin dominance, and how many large coins did better than Bitcoin. Explained in plain words.",
});

export default async function BitcoinSharePage() {
  const known = await firstLook([
    {
      key: ["/api/market/bitcoin-share"],
      read: async () => {
        const data = await storedShare();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <BitcoinShareView />
    </OpenToAll>
  );
}
