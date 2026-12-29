import { OpenToAll } from "@/components/SignIn";
import { storedDetails } from "@/lib/coin-details";
import { firstLook } from "@/lib/first-look";
import { storedCoin } from "@/lib/market";
import { coinMetadata, readId, type Props } from "./coin-props";
import { CoinView } from "./view";

export const generateMetadata = coinMetadata;

export default async function CoinPage(props: Props) {
  const id = await readId(props);
  const known = await firstLook([
    { key: ["/api/market/coins", id], read: () => storedCoin(id) },
    {
      key: [`/api/market/coins/${encodeURIComponent(id)}`, "details"],
      read: async () => {
        const details = await storedDetails(id);
        return details && { data: details };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <CoinView id={id} />
    </OpenToAll>
  );
}
