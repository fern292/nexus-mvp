import { HAD_BOUGHT } from "@/lib/had-bought";
import { publicPage } from "@/lib/language-server";
import { HadBoughtPage, type Query } from "./what-if-page";

export const generateMetadata = publicPage({
  path: HAD_BOUGHT,
  title: "What if I had bought crypto?",
  description:
    "Pick a coin, an amount and a day, and see what it would be worth now. With real prices, for 1,000 coins and more than seventy currencies.",
});

export default async function WhatIfPage({ searchParams }: { searchParams: Promise<Query> }) {
  return <HadBoughtPage coin="bitcoin" query={await searchParams} />;
}
