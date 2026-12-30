import { OpenToAll } from "@/components/SignIn";
import { pageTitle } from "@/lib/language-server";
import { SharedView } from "./view";

// Not for search engines, like every page that doesn't say otherwise (see app/layout.tsx).
export const generateMetadata = pageTitle("A shared portfolio");

export default function SharedPage() {
  return (
    <OpenToAll>
      <SharedView />
    </OpenToAll>
  );
}
