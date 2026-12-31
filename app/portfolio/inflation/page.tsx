import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { InflationView } from "./view";

export const generateMetadata = pageTitle("Did I beat inflation?");

export default function InflationPage() {
  return (
    <RequireSession>
      <InflationView />
    </RequireSession>
  );
}
