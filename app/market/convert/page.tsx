import { cookies } from "next/headers";
import { CONVERTER } from "@/lib/convert";
import { CURRENCY_COOKIE, readCurrency } from "@/lib/currency";
import { publicPage } from "@/lib/language-server";
import { ConvertPage, type Query, readDay } from "./convert-page";

export const generateMetadata = publicPage({
  path: CONVERTER,
  title: "Crypto converter",
  description:
    "What Bitcoin, Ethereum or any of 1,000 coins is worth right now in dollars, euros, pesos and more than seventy currencies, and how much of a coin your money buys.",
});

export default async function ConverterPage({ searchParams }: { searchParams: Promise<Query> }) {
  const code = readCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  return <ConvertPage coin="bitcoin" code={code} day={readDay(await searchParams)} />;
}
