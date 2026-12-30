import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { MONTHS } from "@/lib/months";
import { storedMonths } from "@/lib/read-months";
import { MonthsView } from "./view";

export const generateMetadata = publicPage({
  path: MONTHS,
  title: "Bitcoin month by month",
  description:
    "How much Bitcoin's price rose or fell in each month since 2013, year by year, and how often each month of the calendar ended higher.",
});

export default async function MonthsPage() {
  const known = await firstLook([
    {
      key: ["/api/market/months"],
      read: async () => {
        const data = await storedMonths();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <MonthsView />
    </OpenToAll>
  );
}
