import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { HistoryView } from "./view";

export const generateMetadata = pageTitle("Purchases and sales");

export default function HistoryPage() {
  return (
    <RequireSession>
      <HistoryView />
    </RequireSession>
  );
}
