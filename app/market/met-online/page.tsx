import { OpenToAll } from "@/components/SignIn";
import { MET_ONLINE } from "@/lib/met-online";
import { publicPage } from "@/lib/language-server";
import { MetOnlineView } from "./view";

export const generateMetadata = publicPage({
  path: MET_ONLINE,
  title: "Someone I met online wants me to invest in crypto",
  description:
    "Is someone from a dating app or a chat telling you about crypto? See how this scam usually goes, and what to do at each step.",
});

export default function MetOnlinePage() {
  return (
    <OpenToAll>
      <MetOnlineView />
    </OpenToAll>
  );
}
