import { OpenToAll } from "@/components/SignIn";
import { DIVORCE } from "@/lib/divorce";
import { publicPage } from "@/lib/language-server";
import { DivorceView } from "./view";

export const generateMetadata = publicPage({
  path: DIVORCE,
  title: "Crypto in a divorce",
  description:
    "How coins are found, valued and split in a divorce, what is taxed, and what each of you should write down.",
});

export default function DivorcePage() {
  return (
    <OpenToAll>
      <DivorceView />
    </OpenToAll>
  );
}
