import { NextRequest } from "next/server";
import { withUser } from "@/lib/api";
import { readNftPicture } from "@/lib/pictures";

/** GET /api/nfts/picture?of=: an NFT's picture, passed on so that browsers only ever ask Folioheron. */
export const GET = withUser(async (_user, request: NextRequest) => {
  const url = request.nextUrl.searchParams.get("of") ?? "";
  const picture = await readNftPicture(url).catch(() => null);
  if (!picture) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, max-age=3600" },
    });
  }
  return new Response(picture.bytes, {
    headers: { "Content-Type": picture.type, "Cache-Control": "private, max-age=604800" },
  });
});
