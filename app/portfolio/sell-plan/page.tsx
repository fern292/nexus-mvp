import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SellPlanView } from "./view";

export const generateMetadata = pageTitle("Selling plan");

export default function SellPlanPage() {
  return (
    <RequireSession>
      <SellPlanView />
    </RequireSession>
  );
}
