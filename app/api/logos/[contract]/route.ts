import { withUser } from "@/lib/api";
import { findLogo } from "@/lib/logos";

/** GET /api/logos/:contract: a token's logo, passed on so that browsers only ever ask Folioheron. */
export const GET = withUser(
  async (_user, _request: Request, { params }: { params: Promise<{ contract: string }> }) => {
    const logo = await findLogo((await params).contract);
    if (!logo) {
      return new Response(null, {
        status: 404,
        headers: { "Cache-Control": "private, max-age=3600" },
      });
    }
    return new Response(logo.bytes, {
      headers: { "Content-Type": logo.type, "Cache-Control": "private, max-age=86400" },
    });
  }
);
