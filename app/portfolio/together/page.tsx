import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { TogetherView } from "./view";

export const generateMetadata = pageTitle("Do my coins move together?");

export default function TogetherPage() {
  return (
    <RequireSession>
      <TogetherView />
    </RequireSession>
  );
}
