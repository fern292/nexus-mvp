import { OpenToAll } from "@/components/SignIn";
import { listMoves } from "@/lib/famous";
import { BIG_USD, movesPath } from "@/lib/famous-list";
import { firstLook } from "@/lib/first-look";
import { publicPage } from "@/lib/language-server";
import { BigMovesView } from "./view";

export const generateMetadata = publicPage({
  path: "/market/big-moves",
  title: "The latest big crypto moves by famous wallets",
  description:
    "Every time Binance, Tether, El Salvador or another famous wallet moved $1 million or more, the newest first.",
});

export default async function BigMovesPage() {
  const known = await firstLook([
    { key: [movesPath(BIG_USD)], read: async () => ({ data: await listMoves() }) },
  ]);
  return (
    <OpenToAll known={known}>
      <BigMovesView />
    </OpenToAll>
  );
}
