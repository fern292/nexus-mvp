import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { BorrowedTradingView } from "./view";

export const generateMetadata = publicPage({
  path: BORROWED_TRADING,
  title: "Trading with borrowed money",
  description: "How small a move of the price takes everything you put in.",
});

export default function BorrowedTradingPage() {
  return (
    <OpenToAll>
      <BorrowedTradingView />
    </OpenToAll>
  );
}
