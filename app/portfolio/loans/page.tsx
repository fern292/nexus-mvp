import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { LoansView } from "./view";

export const generateMetadata = pageTitle("Loan watch");

export default function LoansPage() {
  return (
    <RequireSession>
      <LoansView />
    </RequireSession>
  );
}
