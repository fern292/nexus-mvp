import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { PortfolioView } from "./view";

export const generateMetadata = pageTitle("Portfolio");

export default function PortfolioPage() {
  return (
    <RequireSession>
      <PortfolioView />
    </RequireSession>
  );
}
