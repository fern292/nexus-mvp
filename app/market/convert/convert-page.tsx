import { OpenToAll } from "@/components/SignIn";
import { listRates } from "@/lib/exchange-rates";
import { firstLook } from "@/lib/first-look";
import { storedCoin } from "@/lib/market";
import { ConvertView } from "./view";

/** The converter, with its first numbers already in what the server sends. */
export async function ConvertPage({ coin, code }: { coin: string; code: string }) {
  const known = await firstLook([
    { key: ["/api/market/coins", coin], read: () => storedCoin(coin) },
    { key: ["/api/market/rates"], read: async () => ({ data: await listRates() }) },
  ]);
  return (
    <OpenToAll known={known}>
      <ConvertView key={`${coin} ${code}`} start={{ coin, code }} />
    </OpenToAll>
  );
}
