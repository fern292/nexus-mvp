import { pageTitle } from "@/lib/language-server";
import { OpenToAll } from "@/components/SignIn";
import { MarketView } from "./view";

export const generateMetadata = pageTitle("Market Watch");

export default function MarketPage() {
  return (
    <OpenToAll>
      <MarketView />
    </OpenToAll>
  );
}
