import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { DashboardView } from "./view";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <RequireSession>
      <DashboardView />
    </RequireSession>
  );
}
