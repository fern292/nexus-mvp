import { OpenToAll } from "@/components/SignIn";
import { CHARITY } from "@/lib/charity";
import { publicPage } from "@/lib/language-server";
import { GiveToCharityView } from "./view";

export const generateMetadata = publicPage({
  path: CHARITY,
  title: "Give crypto to charity: coins or money?",
  description:
    "See whether giving the coins themselves leaves more for the charity than selling them first, how to check a charity, and which papers you need.",
});

export default function GiveToCharityPage() {
  return (
    <OpenToAll>
      <GiveToCharityView />
    </OpenToAll>
  );
}
