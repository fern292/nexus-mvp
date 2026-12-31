import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { ATM } from "@/lib/atm";
import { CryptoAtmView } from "./view";

export const generateMetadata = publicPage({
  path: ATM,
  title: "What does a Bitcoin ATM really cost?",
  description:
    "Type in what you pay and how many coins you get, and see how much the machine keeps. With the signs of the most common ATM scam.",
});

export default function CryptoAtmPage() {
  return (
    <OpenToAll>
      <CryptoAtmView />
    </OpenToAll>
  );
}
