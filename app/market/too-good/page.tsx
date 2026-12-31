import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { TOO_GOOD } from "@/lib/too-good";
import { TooGoodView } from "./view";

export const generateMetadata = publicPage({
  path: TOO_GOOD,
  title: "Is this crypto interest rate too good to be true?",
  description:
    "Type in what someone promises, a day, a week or a month, and see what it comes to in a year, what is usual, and how similar offers ended.",
});

export default function TooGoodPage() {
  return (
    <OpenToAll>
      <TooGoodView />
    </OpenToAll>
  );
}
