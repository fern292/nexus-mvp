import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { TaxView } from "./view";

export const generateMetadata = pageTitle("US tax report");

export default function TaxPage() {
  return (
    <RequireSession>
      <TaxView />
    </RequireSession>
  );
}
