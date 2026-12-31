import { NextRequest } from "next/server";
import { ApiError, withVisitor } from "@/lib/api";
import { LANGUAGE_COOKIE, makeTr, readLanguage } from "@/lib/language";
import { findCoin, priceKey } from "@/lib/market";
import { fileName, writePrices } from "@/lib/price-file";
import { allowAttempt, clientIp } from "@/lib/rate-limit";
import { wordsOf } from "@/lib/words";

export const maxDuration = 60;

/** GET /api/market/coins/:id/file: what a coin cost each day, as a spreadsheet to keep. */
export const GET = withVisitor(
  async (userId, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const who = userId ?? clientIp(Object.fromEntries(request.headers));
    if (!(await allowAttempt("price-file", who, { max: 10 }))) {
      throw new ApiError(429, "That's a lot of downloads. Wait a minute.");
    }
    const coin = await findCoin(userId, (await params).id);
    const chosen = request.cookies.get(LANGUAGE_COOKIE)?.value;
    const language = readLanguage(chosen, request.headers.get("accept-language"));
    const tr = makeTr(language, wordsOf(language));
    const file = await writePrices(priceKey(coin), {
      day: tr("Day"),
      price: tr("Price in US dollars"),
      note: tr("What one {0} cost around noon UTC each day. From DefiLlama.", coin.name),
      sheet: coin.name,
    });
    const today = new Date().toISOString().slice(0, 10);
    return new Response(file, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName(coin.symbol)}-prices-${today}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  }
);
