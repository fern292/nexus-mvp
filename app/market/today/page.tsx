import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedToday } from "@/lib/today";
import { TodayView } from "./view";

export const generateMetadata = publicPage({
  path: "/market/today",
  title: "Crypto today: biggest winners and losers",
  description:
    "What happened in crypto in the last 24 hours: the coins that rose and fell the most, the size of the market, and the largest moves by famous wallets.",
});

export default async function TodayPage() {
  const known = await firstLook([
    {
      key: ["/api/market/today"],
      read: async () => {
        const data = await storedToday();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <TodayView />
    </OpenToAll>
  );
}
