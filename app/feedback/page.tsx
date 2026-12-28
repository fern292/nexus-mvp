import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { FeedbackView } from "./view";

export const generateMetadata = pageTitle("Feedback");

export default function FeedbackPage() {
  return (
    <RequireSession>
      <FeedbackView />
    </RequireSession>
  );
}
