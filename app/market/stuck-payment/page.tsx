import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { StuckPaymentView } from "./view";

export const generateMetadata = publicPage({
  path: STUCK_PAYMENT,
  title: "Crypto payment stuck or pending: what now?",
  description:
    "Why a Bitcoin or Ethereum payment hasn't arrived, how to speed it up or cancel it, and what to do when it is at an exchange.",
});

export default function StuckPaymentPage() {
  return (
    <OpenToAll>
      <StuckPaymentView />
    </OpenToAll>
  );
}
