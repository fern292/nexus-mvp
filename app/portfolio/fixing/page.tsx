import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { FixingView } from "./view";

export const generateMetadata = pageTitle("What needs fixing?");

export default function FixingPage() {
  return (
    <RequireSession>
      <FixingView />
    </RequireSession>
  );
}
