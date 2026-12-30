import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { storedSupplies } from "@/lib/supplies";
import { COINS_TO_COME } from "@/lib/supply-list";
import { ToComeView } from "./view";

export const generateMetadata = publicPage({
  path: COINS_TO_COME,
  title: "Which coins have many more to come?",
  description:
    "The 100 largest coins with how many of each are out already and how many are still to come, which can weigh on the price.",
});

export default async function ToComePage() {
  const known = await firstLook([{ key: ["/api/market/supplies"], read: storedSupplies }]);
  return (
    <OpenToAll known={known}>
      <ToComeView />
    </OpenToAll>
  );
}
