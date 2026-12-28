import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { FeesView } from "./view";

export const generateMetadata = pageTitle("Fees paid");

export default function FeesPage() {
  return (
    <RequireSession>
      <FeesView />
    </RequireSession>
  );
}
