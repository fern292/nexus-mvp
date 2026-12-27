import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { MarketView } from "./view";

export const metadata: Metadata = { title: "Market Watch" };

export default function MarketPage() {
  return (
    <RequireSession>
      <MarketView />
    </RequireSession>
  );
}
