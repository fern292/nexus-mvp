import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { BUY_WITH_CRYPTO } from "@/lib/buy-with-crypto";
import { BuyWithCryptoView } from "./view";

export const generateMetadata = publicPage({
  path: BUY_WITH_CRYPTO,
  title: "Buy a house or car with crypto",
  description: "What the bank or seller wants to see, and what it means for taxes.",
});

export default function BuyWithCryptoPage() {
  return (
    <OpenToAll>
      <BuyWithCryptoView />
    </OpenToAll>
  );
}
