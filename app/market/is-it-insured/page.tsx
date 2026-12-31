import { OpenToAll } from "@/components/SignIn";
import { INSURED } from "@/lib/insured";
import { publicPage } from "@/lib/language-server";
import { InsuredView } from "./view";

export const generateMetadata = publicPage({
  path: INSURED,
  title: "Is my crypto insured?",
  description:
    "What is and isn't covered at an exchange, in your own wallet, by home insurance and at a broker.",
});

export default function InsuredPage() {
  return (
    <OpenToAll>
      <InsuredView />
    </OpenToAll>
  );
}
