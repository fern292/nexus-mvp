import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { FeedbackView } from "./view";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <RequireSession>
      <FeedbackView />
    </RequireSession>
  );
}
