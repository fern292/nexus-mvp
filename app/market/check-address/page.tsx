import { OpenToAll } from "@/components/SignIn";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { publicPage } from "@/lib/language-server";
import { CheckAddressView } from "./view";

export const generateMetadata = publicPage({
  path: CHECK_ADDRESS,
  title: "Check a crypto address before you send",
  description:
    "Paste a Bitcoin, Ethereum, Solana or other crypto address to see which network it belongs to, whether it was mistyped, and whether it is the one you were given. It never leaves your browser.",
});

export default function CheckAddressPage() {
  return (
    <OpenToAll>
      <CheckAddressView />
    </OpenToAll>
  );
}
