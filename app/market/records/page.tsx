import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { RECORDS } from "@/lib/record-list";
import { storedRecords } from "@/lib/records";
import { RecordsView } from "./view";

export const generateMetadata = publicPage({
  path: RECORDS,
  title: "How far are Bitcoin and other coins from their record?",
  description:
    "The 100 largest coins with the highest price each ever had, when that was, how far below it they are today, and how much they would have to rise to get back.",
});

export default async function RecordsPage() {
  const known = await firstLook([{ key: ["/api/market/records"], read: storedRecords }]);
  return (
    <OpenToAll known={known}>
      <RecordsView />
    </OpenToAll>
  );
}
