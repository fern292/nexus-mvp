import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { BACKUP_TEST } from "@/lib/backup-test";
import { BackupTestView } from "./view";

export const generateMetadata = publicPage({
  path: BACKUP_TEST,
  title: "How to test a crypto wallet backup",
  description:
    "Find out whether your recovery phrase works before you need it, on a Ledger, Trezor, BitBox or a wallet app, without typing it into a website.",
});

export default function BackupTestPage() {
  return (
    <OpenToAll>
      <BackupTestView />
    </OpenToAll>
  );
}
