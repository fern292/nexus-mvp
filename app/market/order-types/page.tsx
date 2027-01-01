import { OpenToAll } from "@/components/SignIn";
import { publicPage } from "@/lib/language-server";
import { ORDER_TYPES } from "@/lib/order-types";
import { OrderTypesView } from "./view";

export const generateMetadata = publicPage({
  path: ORDER_TYPES,
  title: "Which kind of order should I use?",
  description: "Buying right away, at a set price, or selling by itself if the price falls.",
});

export default function OrderTypesPage() {
  return (
    <OpenToAll>
      <OrderTypesView />
    </OpenToAll>
  );
}
