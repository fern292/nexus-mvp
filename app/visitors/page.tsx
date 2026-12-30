import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { VisitorsView } from "./view";

export const metadata: Metadata = { title: "Visitors" };

export default function VisitorsPage() {
  return (
    <RequireSession>
      <VisitorsView />
    </RequireSession>
  );
}
