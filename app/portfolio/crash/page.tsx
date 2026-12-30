import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { CrashView } from "./view";

export const generateMetadata = pageTitle("What if a crash came?");

export default function CrashPage() {
  return (
    <RequireSession>
      <CrashView />
    </RequireSession>
  );
}
