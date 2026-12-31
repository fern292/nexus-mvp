import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { SEND_ABROAD } from "@/lib/send-abroad";
import { SendAbroadView } from "./view";

export const generateMetadata = publicPage({
  path: SEND_ABROAD,
  title: "Send money abroad: crypto or a regular transfer?",
  description:
    "Compare what arrives with a regular money transfer and with crypto, at the real exchange rate, with the costs that usually stay hidden.",
});

export default function SendAbroadPage() {
  return (
    <OpenToAll>
      <SendAbroadView />
    </OpenToAll>
  );
}
