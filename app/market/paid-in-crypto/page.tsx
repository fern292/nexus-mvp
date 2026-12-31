import { OpenToAll } from "@/components/SignIn";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import { publicPage } from "@/lib/language-server";
import { PaidInCryptoView } from "./view";

export const generateMetadata = publicPage({
  path: PAID_IN_CRYPTO,
  title: "Getting paid in crypto for work",
  description:
    "What to put on an invoice, how much to keep for taxes, and when to change it into money.",
});

export default function PaidInCryptoPage() {
  return (
    <OpenToAll>
      <PaidInCryptoView />
    </OpenToAll>
  );
}
