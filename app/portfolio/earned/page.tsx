import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { EarnedView } from "./view";

export const generateMetadata = pageTitle("What have my coins earned?");

export default function EarnedPage() {
  return (
    <RequireSession>
      <EarnedView />
    </RequireSession>
  );
}
