import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { readRegularly, regularKey, regularPath, type Regularly } from "@/lib/buying-regularly";
import { firstLook } from "@/lib/first-look";
import { storedCoin } from "@/lib/market";
import { readRegular } from "@/lib/past-price";
import { RegularView } from "./view";

export type Query = Record<string, string | string[] | undefined>;

/** "What if I had bought every month?", with its first answer already in what the server sends. */
export async function RegularPage({ coin, query }: { coin: string; query: Query }) {
  const asked = readRegularly(query);
  const start: Regularly = {
    coin,
    every: asked.every ?? "month",
    years: asked.years ?? 5,
    ...(await completeMoney(asked)),
  };
  const known = await firstLook([
    {
      key: [regularKey(start)],
      read: async () => {
        const found = await storedCoin(coin);
        return found && { data: await readRegular(found.data.coin, start) };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <RegularView key={regularPath(start)} start={start} />
    </OpenToAll>
  );
}
