import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { DashboardView } from "./view";

export const generateMetadata = pageTitle("Dashboard");

export default function DashboardPage() {
  return (
    <RequireSession>
      <DashboardView />
    </RequireSession>
  );
}
