import { publicPage } from "@/lib/language-server";
import { LEARN } from "@/lib/lessons";
import { LearnView } from "./view";

export const generateMetadata = publicPage({
  path: LEARN,
  title: "Learn crypto in 10 minutes",
  description:
    "Six short lessons for complete beginners, each with one question: what crypto is, where to keep it, why prices jump, how to buy your first coin, scams and taxes. Free, without an account.",
});

export default function LearnPage() {
  return <LearnView />;
}
