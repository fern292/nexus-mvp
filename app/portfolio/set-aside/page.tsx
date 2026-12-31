import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SetAsideView } from "./view";

export const generateMetadata = pageTitle("Money to set aside for taxes");

export default function SetAsidePage() {
  return (
    <RequireSession>
      <SetAsideView />
    </RequireSession>
  );
}
