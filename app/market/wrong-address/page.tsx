import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { WRONG_ADDRESS } from "@/lib/wrong-address";
import { WrongAddressView } from "./view";

export const generateMetadata = publicPage({
  path: WRONG_ADDRESS,
  title: "I sent crypto to the wrong address",
  description:
    "Whether you can get coins back that went to a wrong address, the wrong network or an exchange without a memo, and whom to ask.",
});

export default function WrongAddressPage() {
  return (
    <OpenToAll>
      <WrongAddressView />
    </OpenToAll>
  );
}
