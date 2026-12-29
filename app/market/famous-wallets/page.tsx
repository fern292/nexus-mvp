import { listFamous } from "@/lib/famous";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { OpenToAll } from "@/components/SignIn";
import { FamousView } from "./view";

export const generateMetadata = publicPage({
  path: "/market/famous-wallets",
  title: "Famous crypto wallets and what they hold",
  description:
    "What Binance, Tether, El Salvador and other well-known owners hold right now, and an alert when they move a lot of it.",
});

export default async function FamousPage() {
  const known = await firstLook([
    { key: ["/api/famous"], read: async () => ({ data: await listFamous() }) },
  ]);
  return (
    <OpenToAll known={known}>
      <FamousView />
    </OpenToAll>
  );
}
