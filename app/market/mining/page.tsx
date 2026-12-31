import { OpenToAll } from "@/components/SignIn";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { MINING } from "@/lib/mining";
import { readMining } from "@/lib/read-bitcoin";
import { MiningView } from "./view";

export const generateMetadata = publicPage({
  path: MINING,
  title: "Is it worth mining Bitcoin at home?",
  description:
    "Enter what your electricity costs and see whether a Bitcoin mining machine would make or lose money today, and how long it takes to pay for itself.",
});

export default async function MiningPage() {
  const known = await firstLook([
    { key: ["/api/market/mining"], read: async () => ({ data: await readMining() }) },
  ]);
  return (
    <OpenToAll known={known}>
      <MiningView />
    </OpenToAll>
  );
}
