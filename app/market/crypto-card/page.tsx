import { OpenToAll } from "@/components/SignIn";
import { CRYPTO_CARD } from "@/lib/crypto-card";
import { publicPage } from "@/lib/language-server";
import { CryptoCardView } from "./view";

export const generateMetadata = publicPage({
  path: CRYPTO_CARD,
  title: "Is a crypto card worth it?",
  description:
    "What paying with a crypto card really brings or costs in a year, with its fees and taxes, compared with your normal card.",
});

export default function CryptoCardPage() {
  return (
    <OpenToAll>
      <CryptoCardView />
    </OpenToAll>
  );
}
