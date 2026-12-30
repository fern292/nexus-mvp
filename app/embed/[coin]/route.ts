import { boxHeaders, drawEmptyBox, drawPriceBox } from "@/lib/draw-price-box";
import { getCurrency } from "@/lib/exchange-rates";
import { makeTr } from "@/lib/language";
import { logError } from "@/lib/log";
import { getMarket } from "@/lib/market-data";
import { readBox, readCoins } from "@/lib/price-box";
import { wordsOf } from "@/lib/words";

/**
 * GET /embed/:coin?currency=EUR&lang=es&look=dark: a coin's price, for other websites to show in a
 * page. Up to five coins with commas between them share one box. The same for everyone and without a session. A host with a cache in front, such as Vercel,
 * asks for each one every five minutes, however many people look at it.
 */
export async function GET(request: Request, { params }: { params: Promise<{ coin: string }> }) {
  const { coin: asked } = await params;
  const { code, language, look } = readBox(new URL(request.url).searchParams);
  const headers = boxHeaders(look);
  const plain = makeTr(language, wordsOf(language));
  try {
    const [{ coins, fetchedAt }, currency] = await Promise.all([getMarket(), getCurrency(code)]);
    const byId = new Map(coins.filter((c) => c.isTop).map((c) => [c.id, c]));
    // One that is no longer among the largest leaves the others.
    const shown = readCoins(asked).flatMap((id) => byId.get(id) ?? []);
    if (shown.length === 0) {
      return new Response(drawEmptyBox(look, plain, plain("Coin not found")), {
        status: 404,
        headers: { ...headers, "Cache-Control": "public, max-age=0, s-maxage=300" },
      });
    }
    const tr = makeTr(language, wordsOf(language), currency);
    return new Response(drawPriceBox(shown, { look }, tr, fetchedAt), {
      headers: {
        ...headers,
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    logError("[price box] Failed:", err);
    const message = plain("Prices couldn't be read just now. Try again in a minute.");
    return new Response(drawEmptyBox(look, plain, message), {
      status: 502,
      headers: { ...headers, "Cache-Control": "no-store" },
    });
  }
}
