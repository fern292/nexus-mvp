import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { TaxView } from "./view";

export const metadata: Metadata = { title: "US tax report" };

export default function TaxPage() {
  return (
    <RequireSession>
      <TaxView />
    </RequireSession>
  );
}
