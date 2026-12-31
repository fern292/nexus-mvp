import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { BuyMoreView } from "./view";

export const generateMetadata = pageTitle("What if I buy more?");

export default function BuyMorePage() {
  return (
    <RequireSession>
      <BuyMoreView />
    </RequireSession>
  );
}
