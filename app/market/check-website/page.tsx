import { OpenToAll } from "@/components/SignIn";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { publicPage } from "@/lib/language-server";
import { CheckWebsiteView } from "./view";

export const generateMetadata = publicPage({
  path: CHECK_WEBSITE,
  title: "Is this crypto website real?",
  description:
    "Paste a link to see whether it is the official address of Coinbase, Binance, MetaMask, Ledger or another well-known name, or only looks like it. The link never leaves your browser.",
});

export default function CheckWebsitePage() {
  return (
    <OpenToAll>
      <CheckWebsiteView />
    </OpenToAll>
  );
}
