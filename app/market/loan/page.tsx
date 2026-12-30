import { OpenToAll } from "@/components/SignIn";
import { completeMoney } from "@/lib/asked-money";
import { publicPage } from "@/lib/language-server";
import { LOAN, readLoan, USUAL_LIMIT } from "@/lib/loan";
import { LoanView } from "./view";

export const generateMetadata = publicPage({
  path: LOAN,
  title: "Crypto loan calculator",
  description:
    "Borrowing money against your coins? Work out at which price the lender would sell them, and how far the price can fall before that.",
});

export default async function LoanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const asked = readLoan(await searchParams);
  const money = await completeMoney(asked);
  const coins = asked.coins ?? 1;
  return (
    <OpenToAll>
      <LoanView
        start={{
          ...money,
          coins,
          // Without a price it starts with an example: a loan of half of what the coins are worth.
          price: asked.price ?? Number(((money.amount * 2) / coins).toPrecision(12)),
          limit: asked.limit ?? USUAL_LIMIT,
        }}
      />
    </OpenToAll>
  );
}
