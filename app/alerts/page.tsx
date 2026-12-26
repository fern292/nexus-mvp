import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { AlertsView } from "./view";

export const metadata: Metadata = { title: "Alerts" };

export default function AlertsPage() {
  return (
    <RequireSession>
      <AlertsView />
    </RequireSession>
  );
}
