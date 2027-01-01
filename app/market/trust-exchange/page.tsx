import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { TRUST_EXCHANGE } from "@/lib/trust-exchange";
import { TrustExchangeView } from "./view";

export const generateMetadata = publicPage({
  path: TRUST_EXCHANGE,
  title: "Can I trust this exchange?",
  description: "What to check before you open an account or send money.",
});

export default function TrustExchangePage() {
  return (
    <OpenToAll>
      <TrustExchangeView />
    </OpenToAll>
  );
}
