import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { SettingsView } from "./view";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <RequireSession>
      <SettingsView />
    </RequireSession>
  );
}
