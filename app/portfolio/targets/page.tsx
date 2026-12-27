import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { TargetsView } from "./view";

export const metadata: Metadata = { title: "Target mix" };

export default function TargetsPage() {
  return (
    <RequireSession>
      <TargetsView />
    </RequireSession>
  );
}
