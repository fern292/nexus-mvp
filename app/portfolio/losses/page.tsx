import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { LossesView } from "./view";

export const generateMetadata = pageTitle("Losses you could use");

export default function LossesPage() {
  return (
    <RequireSession>
      <LossesView />
    </RequireSession>
  );
}
