import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { ChildrenView } from "./view";

export const generateMetadata = pageTitle("Crypto for your children");

export default function ChildrenPage() {
  return (
    <RequireSession>
      <ChildrenView />
    </RequireSession>
  );
}
