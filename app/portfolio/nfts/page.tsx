import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { NftsView } from "./view";

export const generateMetadata = pageTitle("NFTs");

export default function NftsPage() {
  return (
    <RequireSession>
      <NftsView />
    </RequireSession>
  );
}
