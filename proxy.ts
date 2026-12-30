import { NextResponse, type NextRequest } from "next/server";
import { appUrl, oldUrl } from "@/lib/config";
import { contentSecurityPolicy } from "@/lib/content-security-policy";

/**
 * Give every page a policy that only lets Folioheron's own scripts run. A script someone slipped in
 * could ask the visitor's wallet for something Folioheron never would.
 */
export function proxy(request: NextRequest) {
  const old = oldUrl();
  if (old && old !== appUrl() && request.headers.get("host") === new URL(old).host) {
    const { pathname, search } = request.nextUrl;
    // Not forever, so that a browser doesn't hold on to it if this is ever undone.
    return NextResponse.redirect(`${appUrl()}${pathname}${search}`, 307);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentSecurityPolicy(nonce);

  // Next reads the nonce from the request and puts it on the scripts it writes.
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    {
      // The price box, /embed/bitcoin, has a stricter policy of its own. See lib/draw-price-box.ts.
      source: "/((?!api|embed/[^/]+$|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
