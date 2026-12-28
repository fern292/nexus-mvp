import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { isCoinKey } from "@/lib/networks";
import { PlanView } from "./view";

export const generateMetadata = pageTitle("Buying regularly");

type Props = { searchParams: Promise<{ coin?: string | string[] }> };

export default async function PlanPage({ searchParams }: Props) {
  const { coin } = await searchParams;
  return (
    <RequireSession>
      <PlanView start={typeof coin === "string" && isCoinKey(coin) ? coin : "coingecko:bitcoin"} />
    </RequireSession>
  );
}
