import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { ProblemsView } from "./view";

export const metadata: Metadata = { title: "Problems" };

export default function ProblemsPage() {
  return (
    <RequireSession>
      <ProblemsView />
    </RequireSession>
  );
}
