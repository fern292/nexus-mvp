import { cookies } from "next/headers";
import { CURRENCY_COOKIE, readCurrency } from "@/lib/currency";
import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { SettingsView } from "./view";

export const generateMetadata = pageTitle("Settings");

export default async function SettingsPage() {
  const currency = readCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  return (
    <RequireSession>
      <SettingsView currency={currency} />
    </RequireSession>
  );
}
