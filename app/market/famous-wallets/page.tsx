import { pageTitle } from "@/lib/language-server";
import { OpenToAll } from "@/components/SignIn";
import { FamousView } from "./view";

export const generateMetadata = pageTitle("Famous wallets");

export default function FamousPage() {
  return (
    <OpenToAll>
      <FamousView />
    </OpenToAll>
  );
}
