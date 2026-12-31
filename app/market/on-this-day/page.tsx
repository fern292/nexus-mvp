import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { isMonthDay, ON_THIS_DAY } from "@/lib/on-this-day";
import { readOnThisDay } from "@/lib/read-bitcoin";
import { OnThisDayView } from "./view";

export const generateMetadata = publicPage({
  path: ON_THIS_DAY,
  title: "Bitcoin on this day",
  description:
    "What Bitcoin cost on today's date in every year since 2013, or on any other day you pick, and what happened in crypto on that day.",
});

export default async function OnThisDayPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string | string[] }>;
}) {
  const asked = (await searchParams).day;
  const today = new Date().toISOString().slice(0, 10);
  const start = isMonthDay(asked) ? asked : today.slice(5);
  const known = await firstLook([
    {
      key: [`/api/market/on-this-day?day=${start}`],
      read: async () => ({ data: await readOnThisDay(start) }),
    },
  ]);
  return (
    <OpenToAll known={known}>
      <OnThisDayView start={start} today={today} />
    </OpenToAll>
  );
}
