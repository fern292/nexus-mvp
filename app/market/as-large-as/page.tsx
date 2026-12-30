import { AS_LARGE_AS, ASKED_SMALLER, LARGEST_COIN } from "@/lib/as-large-as";
import { publicPage } from "@/lib/language-server";
import { LargeAsPage } from "./large-page";

export const generateMetadata = publicPage({
  path: AS_LARGE_AS,
  title: "What if a coin was as large as Bitcoin?",
  description:
    "See what one coin would cost if it was as large as Bitcoin, or as any other of the 1,000 largest cryptocurrencies.",
});

export default function AsLargeAsPage() {
  return <LargeAsPage coin={ASKED_SMALLER[0].id} large={LARGEST_COIN} />;
}
