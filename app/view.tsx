"use client";

import { useSession } from "next-auth/react";
import { Landing } from "@/components/Landing";
import { Spinner } from "@/components/ui";
import { PortfolioView } from "./portfolio/view";

/** What Folioheron is, or for someone who is signed in their portfolio right away. */
export function HomeView() {
  const { status } = useSession();
  if (status === "loading") {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }
  return status === "authenticated" ? <PortfolioView /> : <Landing />;
}
