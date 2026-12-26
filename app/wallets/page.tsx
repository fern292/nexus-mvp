import type { Metadata } from "next";
import { RequireSession } from "@/components/SignIn";
import { WalletsView } from "./view";

export const metadata: Metadata = { title: "Wallets" };

export default function WalletsPage() {
  return (
    <RequireSession>
      <WalletsView />
    </RequireSession>
  );
}
