import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SpentView } from "./view";

export const generateMetadata = pageTitle("What did I spend?");

export default function SpentPage() {
  return (
    <RequireSession>
      <SpentView />
    </RequireSession>
  );
}
