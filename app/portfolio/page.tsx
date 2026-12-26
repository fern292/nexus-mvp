import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { PortfolioView } from "./view";

export const metadata: Metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return (
    <RequireSession>
      <PortfolioView />
    </RequireSession>
  );
}
