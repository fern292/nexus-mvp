import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { HistoryView } from "./view";

export const metadata: Metadata = { title: "Purchases and sales" };

export default function HistoryPage() {
  return (
    <RequireSession>
      <HistoryView />
    </RequireSession>
  );
}
