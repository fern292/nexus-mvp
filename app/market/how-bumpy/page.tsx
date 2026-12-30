import { HOW_BUMPY, YARDSTICK } from "@/lib/bumps";
import { publicPage } from "@/lib/language-server";
import { BumpyPage } from "./bumpy-page";

export const generateMetadata = publicPage({
  path: HOW_BUMPY,
  title: "How bumpy is a coin?",
  description:
    "See the best and worst day of any of 1,000 coins in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.",
});

export default function HowBumpyPage() {
  return <BumpyPage coin={YARDSTICK} />;
}
