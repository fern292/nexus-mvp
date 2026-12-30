import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { TimingView } from "./view";

export const generateMetadata = pageTitle("Did I buy at a good time?");

export default function TimingPage() {
  return (
    <RequireSession>
      <TimingView />
    </RequireSession>
  );
}
