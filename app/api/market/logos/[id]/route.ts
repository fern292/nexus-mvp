import { readLogo } from "@/lib/logos";
import { marketCoins } from "@/lib/market-data";

/**
 * GET /api/market/logos/:id: the logo of a coin on the market page. The same for everyone, so a
 * host with a cache in front, such as Vercel, asks for each one once a week.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const coin = (await marketCoins()).find((c) => c.id === id);
  const logo = coin?.image ? await readLogo(coin.image).catch(() => null) : null;
  if (!logo) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(logo.bytes, {
    headers: {
      "Content-Type": logo.type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
}
