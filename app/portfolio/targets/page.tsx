import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { TargetsView } from "./view";

export const generateMetadata = pageTitle("Target mix");

export default function TargetsPage() {
  return (
    <RequireSession>
      <TargetsView />
    </RequireSession>
  );
}
