import { RequireSession } from "@/components/SignIn";
import { coinMetadata, readId, type Props } from "./coin-props";
import { CoinView } from "./view";

export const generateMetadata = coinMetadata;

export default async function CoinPage(props: Props) {
  return (
    <RequireSession>
      <CoinView id={await readId(props)} />
    </RequireSession>
  );
}
