import { BUYING_REGULARLY } from "@/lib/buying-regularly";
import { publicPage } from "@/lib/language-server";
import { RegularPage, type Query } from "./regular-page";

export const generateMetadata = publicPage({
  path: BUYING_REGULARLY,
  title: "What if I had bought crypto every month?",
  description:
    "See what buying a coin for the same amount every week or month would have made, and whether buying all at once did better. With real prices, for 1,000 coins and more than seventy currencies.",
});

export default async function BuyingRegularlyPage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <RegularPage coin="bitcoin" query={await searchParams} />;
}
