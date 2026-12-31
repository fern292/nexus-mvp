import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { NEW_NAMES } from "@/lib/new-names";
import { NewNamesView } from "./view";

export const generateMetadata = publicPage({
  path: NEW_NAMES,
  title: "Has my coin changed its name?",
  description:
    "MATIC became POL, Toncoin became Gram and Fantom became Sonic. See which coins were renamed or swapped for a new one, and whether you have to do anything.",
});

export default function NewNamesPage() {
  return (
    <OpenToAll>
      <NewNamesView />
    </OpenToAll>
  );
}
