import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { CompareView } from "./view";

export const metadata: Metadata = { title: "Compared with Bitcoin" };

export default function ComparePage() {
  return (
    <RequireSession>
      <CompareView />
    </RequireSession>
  );
}
