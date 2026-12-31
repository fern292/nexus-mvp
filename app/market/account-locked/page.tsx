import { OpenToAll } from "@/components/SignIn";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { publicPage } from "@/lib/language-server";
import { AccountLockedView } from "./view";

export const generateMetadata = publicPage({
  path: ACCOUNT_LOCKED,
  title: "Crypto exchange locked my account: what now?",
  description:
    "Why an exchange locks or limits an account, what to send, how long to wait, and where to complain when it doesn't answer.",
});

export default function AccountLockedPage() {
  return (
    <OpenToAll>
      <AccountLockedView />
    </OpenToAll>
  );
}
