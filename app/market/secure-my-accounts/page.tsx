import { OpenToAll } from "@/components/SignIn";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { publicPage } from "@/lib/language-server";
import { SecureAccountsView } from "./view";

export const generateMetadata = publicPage({
  path: SECURE_ACCOUNTS,
  title: "Secure my accounts, step by step",
  description:
    "Four questions about your email, phone number, passwords and exchange, and what to do first. Your answers stay with you.",
});

export default function SecureAccountsPage() {
  return (
    <OpenToAll>
      <SecureAccountsView />
    </OpenToAll>
  );
}
