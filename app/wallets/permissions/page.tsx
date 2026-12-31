import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { AllPermissionsView } from "./view";

export const generateMetadata = pageTitle("Which apps can still move my coins?");

export default function AllPermissionsPage() {
  return (
    <RequireSession>
      <AllPermissionsView />
    </RequireSession>
  );
}
