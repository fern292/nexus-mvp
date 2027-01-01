import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { TAX_LETTER } from "@/lib/tax-letter";
import { TaxLetterView } from "./view";

export const generateMetadata = publicPage({
  path: TAX_LETTER,
  title: "I got a letter from the tax office about crypto",
  description: "What the common letters mean, what to gather, and when to get help.",
});

export default function TaxLetterPage() {
  return (
    <OpenToAll>
      <TaxLetterView />
    </OpenToAll>
  );
}
