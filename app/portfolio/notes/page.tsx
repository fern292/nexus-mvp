import { pageTitle } from "@/lib/language-server";
import { RequireSession } from "@/components/SignIn";
import { NotesView } from "./view";

export const generateMetadata = pageTitle("Notes and reminders");

export default function NotesPage() {
  return (
    <RequireSession>
      <NotesView />
    </RequireSession>
  );
}
