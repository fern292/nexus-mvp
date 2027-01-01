import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { GIVE_FAMILY } from "@/lib/give-family";
import { GiveFamilyView } from "./view";

export const generateMetadata = publicPage({
  path: GIVE_FAMILY,
  title: "Give crypto to a friend or family member",
  description: "The easiest way to do it, and when it matters for taxes.",
});

export default function GiveFamilyPage() {
  return (
    <OpenToAll>
      <GiveFamilyView />
    </OpenToAll>
  );
}
