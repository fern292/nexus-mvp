import { CoinView } from "@/app/market/[id]/view";
import { ownCoinMetadata, readId, type Props } from "@/app/market/[id]/coin-props";
import { RequireSession } from "@/components/SignIn";

export const generateMetadata = ownCoinMetadata;

/** A coin's page, reached from the portfolio and leading back to it. */
export default async function HoldingPage(props: Props) {
  return (
    <RequireSession>
      <CoinView id={await readId(props)} from="portfolio" />
    </RequireSession>
  );
}
