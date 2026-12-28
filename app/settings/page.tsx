import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SettingsView } from "./view";

export const generateMetadata = pageTitle("Settings");

export default function SettingsPage() {
  return (
    <RequireSession>
      <SettingsView />
    </RequireSession>
  );
}
