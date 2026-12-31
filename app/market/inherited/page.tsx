import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { INHERITED } from "@/lib/inherited";
import { InheritedView } from "./view";

export const generateMetadata = publicPage({
  path: INHERITED,
  title: "I inherited crypto: what now?",
  description:
    "How to find crypto someone left behind, get it from an exchange or a wallet, move it safely, and what to ask a tax adviser.",
});

export default function InheritedPage() {
  return (
    <OpenToAll>
      <InheritedView />
    </OpenToAll>
  );
}
