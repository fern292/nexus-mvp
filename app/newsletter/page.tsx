import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { NewsletterView } from "./view";

export const generateMetadata = pageTitle("Newsletter");

export default function NewsletterPage() {
  return (
    <RequireSession>
      <NewsletterView />
    </RequireSession>
  );
}
