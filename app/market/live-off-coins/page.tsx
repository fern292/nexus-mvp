import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { publicPage } from "@/lib/language-server";
import { LIVE_OFF } from "@/lib/live-off";
import { LiveOffView } from "./view";

export const generateMetadata = publicPage({
  path: LIVE_OFF,
  title: "Could I live off my coins?",
  description:
    "Work out how long your crypto would last if you sold a little every month, also if prices fall, and how much you could take without running out.",
});

export default async function LiveOffPage() {
  const { code, amount } = await completeMoney({});
  return (
    <OpenToAll>
      <LiveOffView start={{ code, worth: amount * 1000, monthly: amount * 5 }} />
    </OpenToAll>
  );
}
