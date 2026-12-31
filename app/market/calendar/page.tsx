import { OpenToAll } from "@/components/SignIn";
import { CALENDAR } from "@/lib/calendar";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedHalving } from "@/lib/read-halving";
import { CalendarView } from "./view";

export const generateMetadata = publicPage({
  path: CALENDAR,
  title: "Crypto calendar",
  description:
    "Tax deadlines in seven countries, the days the Fed decides on interest rates, new inflation numbers and the next Bitcoin halving, to add to your own calendar.",
});

export default async function CalendarPage() {
  const known = await firstLook([
    {
      key: ["/api/market/halving"],
      read: async () => {
        const data = await storedHalving();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <CalendarView today={new Date().toISOString().slice(0, 10)} />
    </OpenToAll>
  );
}
