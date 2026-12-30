import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { CheckupView } from "./view";

export const generateMetadata = pageTitle("Portfolio checkup");

export default function CheckupPage() {
  return (
    <RequireSession>
      <CheckupView />
    </RequireSession>
  );
}
