import { OpenToAll } from "@/components/SignIn";
import { bumpsKey } from "@/lib/bumps";
import { firstLook } from "@/lib/first-look";
import { storedCoin } from "@/lib/market";
import { readBumps } from "@/lib/past-price";
import { BumpyView } from "./view";

/** How bumpy one coin is, already in what the server sends. */
export async function BumpyPage({ coin }: { coin: string }) {
  const known = await firstLook([
    {
      key: [bumpsKey(coin)],
      read: async () => {
        const found = await storedCoin(coin);
        return found && { data: await readBumps(found.data.coin) };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <BumpyView key={coin} start={coin} />
    </OpenToAll>
  );
}
