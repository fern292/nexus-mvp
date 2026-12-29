import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { YearView } from "./view";

export const generateMetadata = pageTitle("Year in review");

export default function YearPage() {
  return (
    <RequireSession>
      <YearView />
    </RequireSession>
  );
}
