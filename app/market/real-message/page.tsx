import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { REAL_MESSAGE } from "@/lib/real-message";
import { RealMessageView } from "./view";

export const generateMetadata = publicPage({
  path: REAL_MESSAGE,
  title: "Is this message really from my exchange?",
  description:
    "How to tell a real email, text or call from a fake one, and what to do if you already clicked.",
});

export default function RealMessagePage() {
  return (
    <OpenToAll>
      <RealMessageView />
    </OpenToAll>
  );
}
