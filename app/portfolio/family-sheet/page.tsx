import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { FamilySheetView } from "./view";

export const generateMetadata = pageTitle("A sheet for your family");

export default function FamilySheetPage() {
  return (
    <RequireSession>
      <FamilySheetView />
    </RequireSession>
  );
}
