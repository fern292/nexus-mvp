import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { MarketView } from "./view";

export const generateMetadata = pageTitle("Market Watch");

export default function MarketPage() {
  return (
    <RequireSession>
      <MarketView />
    </RequireSession>
  );
}
