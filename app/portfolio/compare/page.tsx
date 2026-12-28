import { pageTitle } from "@/lib/language-server";
import { connection } from "next/server";
import { RequireSession } from "@/components/SignIn";
import { sp500Enabled } from "@/lib/config";
import { CompareView } from "./view";

export const generateMetadata = pageTitle("How you compare");

export default async function ComparePage() {
  await connection();
  return (
    <RequireSession>
      <CompareView hasSp500={sp500Enabled()} />
    </RequireSession>
  );
}
