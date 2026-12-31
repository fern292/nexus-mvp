import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { WhereKeptView } from "./view";

export const generateMetadata = pageTitle("Where are my coins kept?");

export default function WhereKeptPage() {
  return (
    <RequireSession>
      <WhereKeptView />
    </RequireSession>
  );
}
