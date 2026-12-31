import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { AccountantView } from "./view";

export const generateMetadata = pageTitle("A folder for your accountant");

export default function AccountantPage() {
  return (
    <RequireSession>
      <AccountantView />
    </RequireSession>
  );
}
