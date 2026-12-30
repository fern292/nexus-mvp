import { ApiError, withVisitor } from "@/lib/api";
import { drawCoinPreview } from "@/lib/coin-preview";
import { isLanguage, makeTr } from "@/lib/language";
import { marketCoins } from "@/lib/market-data";
import { wordsOf } from "@/lib/words";

/**
 * GET /api/market/coins/:id/preview?lang=es: the picture other sites show with a link to a coin.
 * The same for everyone, so a host with a cache in front, such as Vercel, draws it twice an hour.
 */
export const GET = withVisitor(
  async (_visitor, request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const coin = (await marketCoins()).find((c) => c.id === id && c.isTop);
    if (!coin) throw new ApiError(404, "Coin not found");
    const asked = new URL(request.url).searchParams.get("lang");
    const language = isLanguage(asked) ? asked : "en";
    const picture = await drawCoinPreview(coin, makeTr(language, wordsOf(language)));
    // Read whole first, so that one that can't be drawn is an error and not half a picture.
    return new Response(await picture.arrayBuffer(), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  }
);
