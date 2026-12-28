import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { AlertsView } from "./view";

export const generateMetadata = pageTitle("Alerts");

export default function AlertsPage() {
  return (
    <RequireSession>
      <AlertsView />
    </RequireSession>
  );
}
