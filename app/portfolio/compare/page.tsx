import type { Metadata } from "next";
import { connection } from "next/server";
import { RequireSession } from "@/components/SignIn";
import { sp500Enabled } from "@/lib/config";
import { CompareView } from "./view";

export const metadata: Metadata = { title: "How you compare" };

export default async function ComparePage() {
  await connection();
  return (
    <RequireSession>
      <CompareView hasSp500={sp500Enabled()} />
    </RequireSession>
  );
}
