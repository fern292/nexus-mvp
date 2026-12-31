import { publicPage } from "@/lib/language-server";
import { QUIZ } from "@/lib/quiz";
import { QuizView } from "./view";

export const generateMetadata = publicPage({
  path: QUIZ,
  title: "A short crypto quiz",
  description:
    "Ten questions about crypto for beginners, with a plain explanation after each answer: wallets, scams, fees, stablecoins and taxes. Free, without an account.",
});

export default function QuizPage() {
  return <QuizView />;
}
