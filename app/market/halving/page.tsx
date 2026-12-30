import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { HALVING } from "@/lib/halving";
import { storedHalving } from "@/lib/read-halving";
import { HalvingView } from "./view";

export const generateMetadata = publicPage({
  path: HALVING,
  title: "When is the next Bitcoin halving?",
  description:
    "A countdown to the day when half as many new bitcoins are made, why that matters, and what the price did after each of the earlier halvings.",
});

export default async function HalvingPage() {
  const known = await firstLook([
    {
      key: ["/api/market/halving"],
      read: async () => {
        const data = await storedHalving();
        return data && { data };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <HalvingView />
    </OpenToAll>
  );
}
