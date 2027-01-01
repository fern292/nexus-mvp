import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { TAKE_CRYPTO } from "@/lib/take-crypto";
import { TakeCryptoView } from "./view";

export const generateMetadata = publicPage({
  path: TAKE_CRYPTO,
  title: "Take crypto payments in my shop",
  description: "What it costs compared with cards, and how to avoid price swings.",
});

export default function TakeCryptoPage() {
  return (
    <OpenToAll>
      <TakeCryptoView />
    </OpenToAll>
  );
}
