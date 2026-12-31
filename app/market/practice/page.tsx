import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { PRACTICE } from "@/lib/practice";
import { PracticeView } from "./view";

export const generateMetadata = publicPage({
  path: PRACTICE,
  title: "Practice with pretend money",
  description:
    "Buy and sell crypto with $10,000 of pretend money at real prices, and see whether you beat simply holding Bitcoin. Free, without an account.",
});

export default function PracticePage() {
  return (
    <OpenToAll>
      <PracticeView />
    </OpenToAll>
  );
}
