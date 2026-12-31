import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { ScamCheckView } from "./view";

export const generateMetadata = publicPage({
  path: SCAM_CHECK,
  title: "Is this a crypto scam?",
  description:
    "Got a message, a call or an offer about crypto that you aren't sure about? Tick what fits, and see right away whether it looks like a scam and what to do now.",
});

export default function ScamCheckPage() {
  return (
    <OpenToAll>
      <ScamCheckView />
    </OpenToAll>
  );
}
