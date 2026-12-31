import { OpenToAll } from "@/components/SignIn";
import { MOVING } from "@/lib/moving";
import { publicPage } from "@/lib/language-server";
import { MovingAbroadView } from "./view";

export const generateMetadata = publicPage({
  path: MOVING,
  title: "Moving to another country with crypto",
  description:
    "What to sort out before you move: which countries tax your coins when you leave, what happens to your exchange accounts, and what to write down.",
});

export default function MovingAbroadPage() {
  return (
    <OpenToAll>
      <MovingAbroadView />
    </OpenToAll>
  );
}
