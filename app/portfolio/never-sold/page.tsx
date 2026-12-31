import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { NeverSoldView } from "./view";

export const generateMetadata = pageTitle("What if I had never sold?");

export default function NeverSoldPage() {
  return (
    <RequireSession>
      <NeverSoldView />
    </RequireSession>
  );
}
