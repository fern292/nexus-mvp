import { cookies } from "next/headers";
import { OpenToAll } from "@/components/SignIn";
import { moneyAmounts } from "@/lib/convert";
import { CURRENCY_COOKIE, readCurrency } from "@/lib/currency";
import { listRates } from "@/lib/exchange-rates";
import { firstLook } from "@/lib/first-look";
import { type Bought, questionPath, readQuestion, yearsBefore } from "@/lib/had-bought";
import { storedCoin } from "@/lib/market";
import { readSince } from "@/lib/past-price";
import { sinceKey } from "./since-key";
import { HadBoughtView } from "./view";

export type Query = Record<string, string | string[] | undefined>;
export const utcToday = () => new Date().toISOString().slice(0, 10);
const YEARS = 5;

/** The question in an address, with something sensible for whatever it leaves out. */
async function complete(coin: string, query: Query, today: string): Promise<Bought> {
  const asked = readQuestion(query, today);
  const code = asked.code ?? readCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  let { amount } = asked;
  if (!amount) {
    const perUsd = (await listRates().catch(() => null))?.[code] ?? 1;
    amount = moneyAmounts({ code, perUsd })[3];
  }
  return { coin, code, amount, day: asked.day ?? yearsBefore(today, YEARS) };
}

/** "What if I had bought?", with its first answer already in what the server sends. */
export async function HadBoughtPage({ coin, query }: { coin: string; query: Query }) {
  const today = utcToday();
  const start = await complete(coin, query, today);
  const known = await firstLook([
    {
      key: [sinceKey(start)],
      read: async () => {
        const found = await storedCoin(coin);
        return found && { data: await readSince(found.data.coin, start.day, start.code) };
      },
    },
  ]);
  return (
    <OpenToAll known={known}>
      <HadBoughtView key={questionPath(start)} start={start} today={today} />
    </OpenToAll>
  );
}
