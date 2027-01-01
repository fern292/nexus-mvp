import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { FAMILY_SCAM } from "@/lib/family-scam";
import { FamilyScamView } from "./view";

export const generateMetadata = publicPage({
  path: FAMILY_SCAM,
  title: "Someone in my family is being scammed",
  description: "How to talk to them, and how to stop the next payment.",
});

export default function FamilyScamPage() {
  return (
    <OpenToAll>
      <FamilyScamView />
    </OpenToAll>
  );
}
