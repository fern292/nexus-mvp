import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { WalletsView } from "./view";

export const generateMetadata = pageTitle("Wallets");

export default function WalletsPage() {
  return (
    <RequireSession>
      <WalletsView />
    </RequireSession>
  );
}
