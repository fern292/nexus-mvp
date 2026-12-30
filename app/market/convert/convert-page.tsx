import { OpenToAll } from "@/components/SignIn";
import { listRates } from "@/lib/exchange-rates";
import { firstLook } from "@/lib/first-look";
import { isPastDay } from "@/lib/had-bought";
import { priceKey, storedCoin } from "@/lib/market";
import { readDayPrice } from "@/lib/past-price";
import { dayPriceKey } from "./day-price-key";
import { ConvertView } from "./view";

export type Query = Record<string, string | string[] | undefined>;

const utcToday = () => new Date().toISOString().slice(0, 10);

/** The day in ?day=2024-03-03. Null for today, and for one that can't be. */
export function readDay({ day }: Query): string | null {
  const today = utcToday();
  return typeof day === "string" && day !== today && isPastDay(day, today) ? day : null;
}

/** The converter, with its first numbers already in what the server sends. */
export async function ConvertPage({
  coin,
  code,
  day,
}: {
  coin: string;
  code: string;
  day: string | null;
}) {
  const known = await firstLook([
    { key: ["/api/market/coins", coin], read: () => storedCoin(coin) },
    { key: ["/api/market/rates"], read: async () => ({ data: await listRates() }) },
    ...(day
      ? [
          {
            key: [dayPriceKey(coin, code, day)],
            read: async () => {
              const found = await storedCoin(coin);
              return found && { data: await readDayPrice(priceKey(found.data.coin), day, code) };
            },
          },
        ]
      : []),
  ]);
  return (
    <OpenToAll known={known}>
      <ConvertView key={`${coin} ${code} ${day}`} start={{ coin, code, day }} today={utcToday()} />
    </OpenToAll>
  );
}
